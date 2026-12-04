import { toolNames } from '../../../public/paint/modules/tool-presentation.js';
import { createDocumentV2EditorCommands } from './document-v2-editor-commands';
import { createDocumentV2LayerCommands } from './document-v2-layer-commands';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedEditorCommands, SharedEditorPort } from './editor-port';
import type { DocumentV2History } from './document-v2-history';
import type { createSharedEditorPresentation } from './editor-connection-presentation';
import type { DocumentV2BindingLifecycle } from './document-v2-editor-lifecycle';

const supported = new Set([...Object.keys(toolNames), 'upscale']);
export function createDocumentV2BindingCommands(
  options: SharedEditorConnectionOptions,
  port: SharedEditorPort,
  presentation: ReturnType<typeof createSharedEditorPresentation>,
  history: DocumentV2History,
  lifecycle: DocumentV2BindingLifecycle,
) {
  const { state, refresh, freeze, editable } = lifecycle;
  const capability = options.documentV2!;
  const idle = () => editable() && !port.busy() && !state.draft?.pending() && !state.projection?.pending();
  const commands: SharedEditorCommands = {
    access(tool) {
      const allowed =
        tool === 'hand' ||
        tool === 'eyedropper' ||
        (editable() &&
          supported.has(tool) &&
          (port.busy() || (!state.draft?.pending() && !state.projection?.pending())));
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
    flush: () => state.projection?.flush(),
  };
  commands.layers = createDocumentV2LayerCommands({
    doc: options.doc,
    history,
    role: options.role,
    blocked: () => state.blocked || state.closing,
    busy: () => port.busy() || !!state.draft?.pending() || !!state.projection?.pending(),
    changed: refresh,
  });
  state.draft = createDocumentV2EditorCommands({
    doc: options.doc,
    history,
    capability,
    role: options.role,
    busy: () => port.busy() || !!state.projection?.pending(),
    blocked: () => state.blocked,
    changed: () => {
      refresh();
      state.projection?.flush();
    },
    failed: freeze,
    recover: async (next) => {
      await state.projection?.recover(next);
    },
  });
  commands.document = state.draft.commands;
  return commands;
}
