import type * as Y from 'yjs';
import { toolNames } from '../../../public/paint/modules/tool-presentation.js';
import { commandRole } from './editor-command-role';
import { createSharedEditorPresentation } from './editor-connection-presentation';
import { disposeEditorResources } from './editor-connection-cleanup';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import { replayDocumentV2 } from './document-v2-replay';
import { createDocumentV2History } from './document-v2-history';
import { createDocumentV2Projection } from './document-v2-projection';
import { createDocumentV2EditorCommands } from './document-v2-editor-commands';
import { createDocumentV2LayerCommands } from './document-v2-layer-commands';
import { connectDocumentV2RasterCommits } from './document-v2-raster-commits';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedCanvasDocument, SharedEditorCommands, SharedEditorLease, SharedEditorPort } from './editor-port';

const supported = new Set([...Object.keys(toolNames), 'upscale']);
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
  let revision = 0;
  const duringSetup = () => {
    revision++;
  };
  options.doc.on('afterTransaction', duringSetup);
  let snapshot!: DocumentV2Snapshot, document!: SharedCanvasDocument;
  try {
    for (;;) {
      const before = revision;
      signal.throwIfAborted();
      presentation.role();
      snapshot = readDocumentV2(options.doc);
      await capability.ensureAssets(snapshot, signal);
      document = await replayDocumentV2(snapshot, capability.readAsset, signal);
      signal.throwIfAborted();
      presentation.role();
      if (before === revision) break;
    }
  } finally {
    options.doc.off('afterTransaction', duringSetup);
  }
  const history = createDocumentV2History(options.doc, {
    epoch: snapshot.epoch,
    revision: () => capability.checkpoint()?.revision ?? null,
  });
  let lease: SharedEditorLease | undefined, projection: ReturnType<typeof createDocumentV2Projection> | undefined;
  let draft: ReturnType<typeof createDocumentV2EditorCommands> | undefined;
  let blocked = false,
    closing = false,
    disposing: Promise<void> | undefined;
  const stops: (() => void)[] = [() => history.destroy()];
  const freeze = (error: unknown) => {
    if (blocked) return;
    blocked = true;
    projection?.freeze();
    presentation.block();
    lease?.refresh();
    failed(error);
  };
  const refresh = () => {
    if (closing) return;
    try {
      presentation.refresh();
    } catch (error) {
      freeze(error);
    }
    lease?.refresh();
  };
  const editable = () => !blocked && !closing && commandRole(options.role) !== 'viewer';
  const idle = () => editable() && !port.busy() && !draft?.pending() && !projection?.pending();
  const dispose = () =>
    (disposing ??= (async () => {
      closing = true;
      let error: unknown;
      try {
        await draft?.dispose();
      } catch (failure) {
        error = failure;
      }
      try {
        disposeEditorResources(stops.splice(0).reverse());
      } catch (failure) {
        error ??= failure;
      }
      if (error) throw error;
    })());
  try {
    const commands: SharedEditorCommands = {
      access(tool) {
        const allowed =
          tool === 'hand' ||
          tool === 'eyedropper' ||
          (editable() && supported.has(tool) && (port.busy() || (!draft?.pending() && !projection?.pending())));
        return { allowed, reason: allowed ? null : 'Shared editing is paused or this project is view-only.' };
      },
      canUndo: () => idle() && history.canUndo(),
      canRedo: () => idle() && history.canRedo(),
      undo() {
        if (idle() && history.undo()) {
          presentation.changed();
          refresh();
        }
      },
      redo() {
        if (idle() && history.redo()) {
          presentation.changed();
          refresh();
        }
      },
      flush: () => projection?.flush(),
    };
    commands.layers = createDocumentV2LayerCommands({
      doc: options.doc,
      history,
      role: options.role,
      blocked: () => blocked || closing,
      busy: () => port.busy() || !!draft?.pending() || !!projection?.pending(),
      changed: refresh,
    });
    draft = createDocumentV2EditorCommands({
      doc: options.doc,
      history,
      capability,
      role: options.role,
      busy: () => port.busy() || !!projection?.pending(),
      blocked: () => blocked,
      changed: () => {
        refresh();
        projection?.flush();
      },
      failed: freeze,
      recover: async (next) => {
        await projection?.recover(next);
      },
    });
    commands.document = draft.commands;
    lease = port.attach(document!, commands);
    stops.push(() => lease!.detach());
    if (!lease.replaceDocument || !lease.cancelGesture || !lease.updateLayers || !lease.cancelRestrictedGesture)
      throw new Error('This editor cannot atomically apply shared results.');
    signal.throwIfAborted();
    presentation.publish();
    stops.push(presentation.dispose);
    projection = createDocumentV2Projection({
      snapshot,
      document: document!,
      lease,
      busy: () => port.busy() || !!draft?.pending(),
      readAsset: capability.readAsset,
      ensureAssets: capability.ensureAssets,
      changed: refresh,
      failed: freeze,
    });
    stops.push(() => projection!.dispose());
    const observe = (transaction: Y.Transaction) => {
      if (blocked || closing) return;
      try {
        const next = readDocumentV2(options.doc);
        validateDocumentV2Transition(snapshot, next);
        const structure =
          JSON.stringify(snapshot.layers.map(({ id, deleted }) => [id, deleted])) !==
          JSON.stringify(next.layers.map(({ id, deleted }) => [id, deleted]));
        const results =
          snapshot.operations
            .filter((op) => op.kind === 'result')
            .map((op) => op.id)
            .join() !==
          next.operations
            .filter((op) => op.kind === 'result')
            .map((op) => op.id)
            .join();
        snapshot = next;
        projection!.queue(next);
        lease!.cancelRestrictedGesture!(next.layers.filter((layer) => !layer.deleted));
        if (transaction.origin !== history.origin && (structure || results) && port.busy()) lease!.cancelGesture!();
        projection!.flush();
        if (transaction.origin === history.origin) presentation.changed();
        refresh();
      } catch (error) {
        freeze(error);
      }
    };
    options.doc.on('afterTransaction', observe);
    stops.push(() => options.doc.off('afterTransaction', observe));
    stops.push(
      connectDocumentV2RasterCommits({
        target: options.target,
        doc: options.doc,
        history,
        author: capability.memberId,
        allowed: () => editable() && !draft?.pending() && (port.busy() || !projection?.pending()),
        failed: (error) => {
          freeze(error);
          void projection?.recover(snapshot).catch(freeze);
        },
      }),
    );
    return { dispose, refresh };
  } catch (error) {
    await dispose();
    throw error;
  }
}
