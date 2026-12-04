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

export function bindSharedEditor(
  options: SharedEditorConnectionOptions,
  port: SharedEditorPort,
  onBlocked: (error: unknown) => void,
  leave: () => void,
) {
  const raster = createSharedRasterDocument(options.doc);
  let lease: SharedEditorLease | undefined;
  let projection: ReturnType<typeof createRasterProjection> | undefined;
  const presentation = createSharedEditorPresentation(options, port, leave);
  let blocked = false;
  let setupChanged = false;
  let stopWatch = () => {};
  const stops: (() => void)[] = [() => raster.destroy()];
  const block = (error: unknown) => {
    if (blocked) return;
    blocked = true;
    presentation.block();
    lease?.refresh();
    onBlocked(error);
  };
  const freeze = (error: unknown) => {
    projection?.dispose();
    block(error);
  };
  const dispose = () => {
    const observers = stopWatch;
    stopWatch = () => {};
    disposeEditorResources([observers, ...stops.splice(0).reverse()]);
  };
  try {
    presentation.role();
    const initial = captureSharedEditorDocument(options.doc, raster, options.readBase);
    const { width, height, layers } = initial.document;
    const invalidate = () => {
      for (const layer of layers) projection?.invalidate(layer.id, { x: 0, y: 0, w: width, h: height });
      projection?.flush();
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
    stopWatch = watchSharedEditor(options.doc, initial, freeze, refresh);
    const commands = createSharedEditorCommands({
      raster,
      role: options.role,
      blocked: () => blocked,
      busy: port.busy,
      flush: () => projection?.flush(),
      changed: presentation.changed,
      failed: freeze,
    });
    lease = port.attach(initial.document, commands);
    stops.push(() => lease!.detach());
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
