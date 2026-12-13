import { useRef } from 'preact/hooks';
import type { ClipboardState } from '../../kinetic/clipboard-state.ts';
import { selectionTextCopy } from './selection-text-copy.ts';

type Props = {
  state: ClipboardState;
  canPaste: boolean;
  onOpen: (open: boolean) => void;
  onText: (text: string) => void;
  onPaste: () => void;
};

export function ClipboardText({ state, canPaste, onOpen, onText, onPaste }: Props) {
  const input = useRef<HTMLTextAreaElement>(null);
  const t = selectionTextCopy();
  return (
    <details id="clipboard-fallback" open={state.open} onToggle={(event) => onOpen(event.currentTarget.open)}>
      <summary>{t.summary}</summary>
      <p id="clipboard-text-help">{t.help}</p>
      <label htmlFor="clipboard-text">{t.json}</label>
      <textarea
        ref={input}
        id="clipboard-text"
        rows={4}
        spellcheck={false}
        maxLength={131072}
        value={state.text}
        aria-describedby="clipboard-text-help clipboard-status"
        onInput={(event) => onText(event.currentTarget.value)}
      />
      <div class="selection-action-grid">
        <button
          id="select-clipboard-text"
          disabled={!state.text || state.busy}
          onClick={() => {
            input.current?.focus();
            input.current?.select();
          }}
        >
          {t.select}
        </button>
        <button id="paste-text" disabled={!canPaste || !state.text.trim()} onClick={onPaste}>
          {t.paste}
        </button>
      </div>
    </details>
  );
}
