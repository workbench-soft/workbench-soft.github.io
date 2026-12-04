import { createSharedEditorPresentation } from './editor-connection-presentation';
import { prepareDocumentV2Editor } from './document-v2-editor-prepare';
import { createDocumentV2BindingLifecycle } from './document-v2-editor-lifecycle';
import { createDocumentV2BindingCommands } from './document-v2-editor-actions';
import { watchDocumentV2Editor } from './document-v2-editor-watch';
import { createDocumentV2History } from './document-v2-history';
import { createDocumentV2Projection } from './document-v2-projection';
import { connectDocumentV2RasterCommits } from './document-v2-raster-commits';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedEditorPort } from './editor-port';

export async function bindDocumentV2Editor(
  options: SharedEditorConnectionOptions,
  port: SharedEditorPort,
  failed: (error: unknown) => void,
  leave: () => void,
  signal: AbortSignal,
) {
  const capability = options.documentV2;
  if (!capability || !port.documentV2 || !port.layerMetadata)
    throw new Error('This editor cannot project shared document results.');
  const presentation = createSharedEditorPresentation(options, port, leave);
  const { snapshot, document } = await prepareDocumentV2Editor(options, capability, presentation, signal);
  const history = createDocumentV2History(options.doc, {
    epoch: snapshot.epoch,
    revision: () => capability.checkpoint()?.revision ?? null,
  });
  const lifecycle = createDocumentV2BindingLifecycle(options.role, presentation, history, failed);
  const { state, dispose, refresh, freeze, editable } = lifecycle;
  try {
    const commands = createDocumentV2BindingCommands(options, port, presentation, history, lifecycle);
    const lease = (state.lease = port.attach(document, commands));
    state.stops.push(() => lease.detach());
    if (!lease.replaceDocument || !lease.cancelGesture || !lease.updateLayers || !lease.cancelRestrictedGesture)
      throw new Error('This editor cannot atomically apply shared results.');
    signal.throwIfAborted();
    presentation.publish();
    state.stops.push(presentation.dispose);
    state.projection = createDocumentV2Projection({
      snapshot,
      document,
      lease,
      busy: () => port.busy() || !!state.draft?.pending(),
      readAsset: capability.readAsset,
      ensureAssets: capability.ensureAssets,
      changed: refresh,
      failed: freeze,
    });
    state.stops.push(() => state.projection!.dispose());
    const watcher = watchDocumentV2Editor(options, snapshot, port, history, presentation, lifecycle);
    state.stops.push(watcher.dispose);
    state.stops.push(
      connectDocumentV2RasterCommits({
        target: options.target,
        doc: options.doc,
        history,
        author: capability.memberId,
        allowed: () => editable() && !state.draft?.pending() && (port.busy() || !state.projection?.pending()),
        failed: (error) => {
          freeze(error);
          void state.projection?.recover(watcher.snapshot()).catch(freeze);
        },
      }),
    );
    return { dispose, refresh };
  } catch (error) {
    await dispose();
    throw error;
  }
}
