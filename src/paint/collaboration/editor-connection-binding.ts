import { createCanvasRasterAdapter } from './canvas-raster-adapter';
import { createSharedEditorCommands } from './editor-connection-actions';
import { disposeEditorResources } from './editor-connection-cleanup';
import { connectSharedEditorCommits } from './editor-connection-commits';
import { createSharedEditorPresentation } from './editor-connection-presentation';
import { captureSharedEditorDocument } from './editor-connection-snapshot';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import { watchSharedEditor } from './editor-connection-watch';
import type { SharedEditorLease, SharedEditorPort } from './editor-port';
import { createRasterProjection } from './raster-projection';
import { createSharedRasterDocument } from './shared-raster';
import { createSharedHistory } from './shared-history';
import { createSharedLayerCommands } from './editor-layer-commands';
import { createLayerMetadataProjection } from './editor-layer-projection';

export function bindSharedEditor(
  options: SharedEditorConnectionOptions,
  port: SharedEditorPort,
  onBlocked: (error: unknown) => void,
  leave: () => void,
) {
  const history = createSharedHistory(options.doc, port.layerMetadata === true);
  const raster = createSharedRasterDocument(options.doc, history);
  let lease: SharedEditorLease | undefined;
  let projection: ReturnType<typeof createRasterProjection> | undefined;
  let layerProjection: ReturnType<typeof createLayerMetadataProjection> | undefined;
  const presentation = createSharedEditorPresentation(options, port, leave);
  let blocked = false;
  let setupChanged = false;
  let stopWatch = () => {};
  const stops: (() => void)[] = [() => history.destroy(), () => raster.destroy()];
  const block = (error: unknown) => {
    if (blocked) return;
    blocked = true;
    presentation.block();
    lease?.refresh();
    onBlocked(error);
  };
  const freeze = (error: unknown) => {
    layerProjection?.dispose();
    projection?.dispose();
    block(error);
  };
  const dispose = () => {
    const observers = stopWatch;
    stopWatch = () => {};
    disposeEditorResources([observers, () => layerProjection?.dispose(), ...stops.splice(0).reverse()]);
  };
  try {
    presentation.role();
    const initial = captureSharedEditorDocument(options.doc, raster, options.readBase, history.origin);
    const { width, height, layers } = initial.document;
    const flush = () => {
      layerProjection?.flush();
      projection?.flush();
    };
    const invalidate = () => {
      for (const layer of layers) projection?.invalidate(layer.id, { x: 0, y: 0, w: width, h: height });
      flush();
    };
    const refresh = () => {
      setupChanged ||= !projection;
      try {
        presentation.refresh();
      } catch (error) {
        freeze(error);
        return;
      }
      lease?.refresh();
    };
    if (port.layerMetadata)
      layerProjection = createLayerMetadataProjection({
        busy: () => !lease || port.busy(),
        apply: (layers) => lease!.updateLayers!(layers),
        restrict: (layers) => lease?.cancelRestrictedGesture?.(layers),
        failed: freeze,
      });
    stopWatch = watchSharedEditor(options.doc, initial, freeze, refresh, layerProjection?.queue);
    const commands = createSharedEditorCommands({
      raster,
      role: options.role,
      blocked: () => blocked,
      busy: port.busy,
      flush,
      refresh,
      changed: presentation.changed,
      failed: freeze,
    });
    if (port.layerMetadata)
      commands.layers = createSharedLayerCommands({
        metadata: initial.metadata,
        history,
        role: options.role,
        blocked: () => blocked,
        busy: port.busy,
        read: initial.validateLayers,
        changed: presentation.changed,
      });
    lease = port.attach(initial.document, commands);
    stops.push(() => lease!.detach());
    if (
      port.layerMetadata &&
      (typeof lease.updateLayers !== 'function' || typeof lease.cancelRestrictedGesture !== 'function')
    )
      throw new Error('The editor does not support safe shared layer projection.');
    presentation.publish();
    stops.push(presentation.dispose);
    if (blocked) return { dispose, refresh };
    projection = createRasterProjection(
      raster,
      width,
      height,
      initial.readBase,
      (updates) => lease!.apply(updates),
      port.busy,
      freeze,
    );
    stops.push(() => projection!.dispose());
    const adapter = createCanvasRasterAdapter(initial.metadata, raster, options.role);
    stops.push(
      connectSharedEditorCommits(
        options.target,
        adapter,
        () => blocked,
        presentation.changed,
        (error) => {
          block(error);
          invalidate();
        },
      ),
    );
    if (setupChanged) invalidate();
    return { dispose, refresh };
  } catch (error) {
    try {
      dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], 'Shared editor attachment and cleanup failed.');
    }
    throw error;
  }
}
