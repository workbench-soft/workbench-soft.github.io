import { h, render } from 'preact';
import { SelectionActions } from '../components/kinetic/SelectionActions.tsx';
import { selectionActionModel } from './selection-action-model.ts';
import { selectionActionContext } from './selection-action-context.ts';
import { performSelectionAction } from './selection-actions.ts';
import { pasteSelectionText } from './clipboard-paste.ts';
import { changeClipboard, readClipboard, watchClipboard } from './clipboard-state.ts';
import { readSaveStatus } from './save-status-state.ts';
import { observeEditSettlement } from './edit-settlement.ts';
import { settleSelectionAction } from './selection-action-confirmation.ts';
import { el } from './dom.ts';
import type { EditorState } from './state.ts';

const bound = new WeakSet<EditorState>();
const rendered = new WeakMap<EditorState, string>();

export function updateSelectionActions(s: EditorState) {
  if (!bound.has(s)) {
    bound.add(s);
    watchClipboard(s, () => updateSelectionActions(s));
    observeEditSettlement(s, (edit, accepted) => settleSelectionAction(s, edit, accepted));
  }
  const clipboard = { ...readClipboard(s) };
  const model = selectionActionModel(s, readSaveStatus(s), clipboard.busy);
  const context = selectionActionContext(s);
  const key = JSON.stringify([model, context, clipboard.version]);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  render(
    h(SelectionActions, {
      model,
      clipboard,
      onAction: (action) => {
        void performSelectionAction(s, action, context);
      },
      onOpen: (open) => {
        if (readClipboard(s).open !== open) changeClipboard(s, { open });
      },
      onText: (text) => changeClipboard(s, { text }),
      onPasteText: () => {
        pasteSelectionText(s, clipboard.text, context);
      },
    }),
    el('selection-actions-panel'),
  );
}
