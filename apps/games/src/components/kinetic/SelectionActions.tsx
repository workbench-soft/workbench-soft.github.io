import { partCount, type SelectionAction, type SelectionActionModel } from '../../kinetic/selection-action-model.ts';
import type { ClipboardState } from '../../kinetic/clipboard-state.ts';
import { ClipboardText } from './ClipboardText.tsx';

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
          aria-describedby="selection-copy-note"
          onClick={() => onAction('copy')}
        >
          Copy
        </button>
        <button
          id="paste-selection"
          disabled={!model.paste}
          aria-describedby="selection-edit-note"
          onClick={() => onAction('paste')}
        >
          Paste
        </button>
        <button
          id="duplicate"
          aria-label={model.count ? `Duplicate ${partCount(model.count)}` : 'Duplicate selected parts'}
          disabled={!model.duplicate}
          aria-describedby="selection-duplicate-note selection-copy-note"
          onClick={() => onAction('duplicate')}
        >
          Duplicate
        </button>
        <button
          id="delete"
          aria-label={model.count ? `Delete ${partCount(model.count)}` : 'Delete selected parts'}
          class="danger"
          disabled={!model.delete}
          aria-describedby="group-delete-note"
          onClick={() => onAction('delete')}
        >
          Delete
        </button>
      </div>
      <p id="selection-copy-note">{model.copyNote}</p>
      <p id="selection-edit-note">
        {model.editReason ||
          'Paste adds the copied selection at the visible scene centre. Delete removes selected parts and their connections.'}
      </p>
      <p id="selection-duplicate-note">
        <span id="group-duplicate-note">
          {model.duplicateReason || 'Duplicate adds a copy up to 24 px right and down.'}
        </span>
      </p>
      <p id="group-delete-note">
        {model.deleteReason || 'Delete removes the selected parts and all their connections.'}
      </p>
      <output id="clipboard-status" aria-live="polite" aria-atomic="true">
        {clipboard.message}
      </output>
      <ClipboardText state={clipboard} canPaste={model.paste} onOpen={onOpen} onText={onText} onPaste={onPasteText} />
    </section>
  );
}
