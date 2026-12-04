import { commandRole } from './editor-command-role';
import { disposeEditorResources } from './editor-connection-cleanup';
import type { SharedRole, SharedEditorLease } from './editor-port';
import type { createSharedEditorPresentation } from './editor-connection-presentation';
import type { createDocumentV2Projection } from './document-v2-projection';
import type { createDocumentV2EditorCommands } from './document-v2-editor-commands';
import type { DocumentV2History } from './document-v2-history';

type BindingState = {
  lease?: SharedEditorLease;
  projection?: ReturnType<typeof createDocumentV2Projection>;
  draft?: ReturnType<typeof createDocumentV2EditorCommands>;
  blocked: boolean;
  closing: boolean;
  stops: (() => void)[];
};
export function createDocumentV2BindingLifecycle(
  role: () => SharedRole,
  presentation: ReturnType<typeof createSharedEditorPresentation>,
  history: DocumentV2History,
  failed: (error: unknown) => void,
) {
  const state: BindingState = { blocked: false, closing: false, stops: [() => history.destroy()] };
  let disposing: Promise<void> | undefined;
  const freeze = (error: unknown) => {
    if (state.blocked) return;
    state.blocked = true;
    state.projection?.freeze();
    presentation.block();
    state.lease?.refresh();
    failed(error);
  };
  const refresh = () => {
    if (state.closing) return;
    try {
      presentation.refresh();
    } catch (error) {
      freeze(error);
    }
    state.lease?.refresh();
  };
  const editable = () => !state.blocked && !state.closing && commandRole(role) !== 'viewer';
  const dispose = () =>
    (disposing ??= (async () => {
      state.closing = true;
      let error: unknown;
      try {
        await state.draft?.dispose();
      } catch (failure) {
        error = failure;
      }
      try {
        disposeEditorResources(state.stops.splice(0).reverse());
      } catch (failure) {
        error ??= failure;
      }
      if (error) throw error;
    })());
  return { state, freeze, refresh, editable, dispose };
}
export type DocumentV2BindingLifecycle = ReturnType<typeof createDocumentV2BindingLifecycle>;
