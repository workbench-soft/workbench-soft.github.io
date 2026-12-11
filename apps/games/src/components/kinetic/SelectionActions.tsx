import type { SelectionAction, SelectionActionModel } from '../../kinetic/selection-action-model.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from './count-text.ts';
import { selectionPanelCopy } from './selection-panel-copy.ts';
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
  const t = selectionPanelCopy();
  const parts = countText(t.lang, model.count, t.parts);
  return (
    <section class="selection-actions" aria-labelledby="selection-actions-title" lang={t.lang}>
      <h3 id="selection-actions-title">{t.title}</h3>
      <div class="selection-action-grid" aria-busy={clipboard.busy}>
        <button
          id="copy-selection"
          aria-label={model.count ? fill(t.copyCount, { parts }) : t.copyAll}
          disabled={!model.copy}
          aria-describedby="selection-copy-description"
          onClick={() => onAction('copy')}
        >
          {t.copy}
        </button>
        <button
          id="paste-selection"
          disabled={!model.paste}
          aria-describedby="selection-edit-description"
          onClick={() => onAction('paste')}
        >
          {t.paste}
        </button>
        <button
          id="duplicate"
          aria-label={model.count ? fill(t.duplicateCount, { parts }) : t.duplicateAll}
          disabled={!model.duplicate}
          aria-describedby="selection-duplicate-description selection-copy-description"
          onClick={() => onAction('duplicate')}
        >
          {t.duplicate}
        </button>
        <button
          id="delete"
          aria-label={model.count ? fill(t.deleteCount, { parts }) : t.deleteAll}
          class="danger"
          disabled={!model.delete}
          aria-describedby="group-delete-description"
          onClick={() => onAction('delete')}
        >
          {t.delete}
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
