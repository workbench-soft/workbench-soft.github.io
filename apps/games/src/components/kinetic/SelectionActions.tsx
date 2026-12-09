import { partCount, type SelectionAction, type SelectionActionModel } from '../../kinetic/selection-action-model.ts';
import type { ClipboardState } from '../../kinetic/clipboard-state.ts';
import { ClipboardText } from './ClipboardText.tsx';
import { SelectionActionNotes } from './SelectionActionNotes.tsx';

type Props = {
  model: SelectionActionModel;
  clipboard: ClipboardState;
  onAction: (action: SelectionAction) => void;
  onOpen: (open: boolean) => void;
  onText: (text: string) => void;
  onPasteText: () => void;
};

export function SelectionActions({ model, clipboard, onAction, onOpen, onText, onPasteText }: Props) {
  return (
    <section class="selection-actions" aria-labelledby="selection-actions-title">
      <h3 id="selection-actions-title">Selection actions</h3>
      <div class="selection-action-grid" aria-busy={clipboard.busy}>
        <button
          id="copy-selection"
          aria-label={model.count ? `Copy ${partCount(model.count)}` : 'Copy selected parts'}
          disabled={!model.copy}
          aria-describedby="selection-copy-description"
          onClick={() => onAction('copy')}
        >
          Copy
        </button>
        <button
          id="paste-selection"
          disabled={!model.paste}
          aria-describedby="selection-edit-description"
          onClick={() => onAction('paste')}
        >
          Paste
        </button>
        <button
          id="duplicate"
          aria-label={model.count ? `Duplicate ${partCount(model.count)}` : 'Duplicate selected parts'}
          disabled={!model.duplicate}
          aria-describedby="selection-duplicate-description selection-copy-description"
          onClick={() => onAction('duplicate')}
        >
          Duplicate
        </button>
        <button
          id="delete"
          aria-label={model.count ? `Delete ${partCount(model.count)}` : 'Delete selected parts'}
          class="danger"
          disabled={!model.delete}
          aria-describedby="group-delete-description"
          onClick={() => onAction('delete')}
        >
          Delete
        </button>
      </div>
      <SelectionActionNotes model={model} />
      <output id="clipboard-status" aria-live="polite" aria-atomic="true">
        {clipboard.message}
      </output>
      <ClipboardText state={clipboard} canPaste={model.paste} onOpen={onOpen} onText={onText} onPaste={onPasteText} />
    </section>
  );
}
