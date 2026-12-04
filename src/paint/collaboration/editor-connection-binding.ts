import { createBindingLayerCommands, createBindingLayerProjection } from './editor-connection-layers';
import { createSharedEditorBindingLifecycle } from './editor-connection-lifecycle';
import { createCanvasRasterAdapter } from './canvas-raster-adapter';
import { createSharedEditorCommands } from './editor-connection-actions';
import { connectSharedEditorCommits } from './editor-connection-commits';
import { captureSharedEditorDocument } from './editor-connection-snapshot';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import { watchSharedEditor } from './editor-connection-watch';
import type { SharedEditorPort } from './editor-port';
import { createRasterProjection } from './raster-projection';
import { createSharedRasterDocument } from './shared-raster';
import { createSharedHistory } from './shared-history';

export function bindSharedEditor(
  options: SharedEditorConnectionOptions,
  port: SharedEditorPort,
  onBlocked: (error: unknown) => void,
  leave: () => void,
) {
  const history = createSharedHistory(options.doc, port.layerMetadata === true);
  const raster = createSharedRasterDocument(options.doc, history);
  const lifecycle = createSharedEditorBindingLifecycle(options, port, onBlocked, leave, [
    () => history.destroy(),
    () => raster.destroy(),
  ]);
  const { state, presentation, block, freeze, dispose, refresh, flush } = lifecycle;
  try {
    presentation.role();
    const initial = captureSharedEditorDocument(options.doc, raster, options.readBase, history.origin);
    const { width, height, layers } = initial.document;
    const invalidate = () => {
      for (const layer of layers) state.projection?.invalidate(layer.id, { x: 0, y: 0, w: width, h: height });
      flush();
    };
    if (port.layerMetadata) state.layerProjection = createBindingLayerProjection(port, lifecycle);
    state.stopWatch = watchSharedEditor(options.doc, initial, freeze, refresh, state.layerProjection?.queue);
    const commands = createSharedEditorCommands({
      raster,
      role: options.role,
      blocked: () => state.blocked,
      busy: port.busy,
      flush,
      refresh,
      changed: presentation.changed,
      failed: freeze,
    });
    if (port.layerMetadata) commands.layers = createBindingLayerCommands(options, port, initial, history, lifecycle);
    state.lease = port.attach(initial.document, commands);
    state.stops.push(() => state.lease!.detach());
    if (
      port.layerMetadata &&
      (typeof state.lease.updateLayers !== 'function' || typeof state.lease.cancelRestrictedGesture !== 'function')
    )
      throw new Error('The editor does not support safe shared layer projection.');
    presentation.publish();
    state.stops.push(presentation.dispose);
    if (state.blocked) return { dispose, refresh };
    state.projection = createRasterProjection(
      raster,
      width,
      height,
      initial.readBase,
      (updates) => state.lease!.apply(updates),
      port.busy,
      freeze,
    );
    state.stops.push(() => state.projection!.dispose());
    const adapter = createCanvasRasterAdapter(initial.metadata, raster, options.role);
    state.stops.push(
      connectSharedEditorCommits(
        options.target,
        adapter,
        () => state.blocked,
        presentation.changed,
        (error) => {
          block(error);
          invalidate();
        },
      ),
    );
    if (state.setupChanged) invalidate();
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
