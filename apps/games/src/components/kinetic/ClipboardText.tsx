import { useRef } from 'preact/hooks';
import type { ClipboardState } from '../../kinetic/clipboard-state.ts';

type Props = {
  state: ClipboardState;
  canPaste: boolean;
  onOpen: (open: boolean) => void;
  onText: (text: string) => void;
  onPaste: () => void;
};

export function ClipboardText({ state, canPaste, onOpen, onText, onPaste }: Props) {
  const input = useRef<HTMLTextAreaElement>(null);
  return (
    <details id="clipboard-fallback" open={state.open} onToggle={(event) => onOpen(event.currentTarget.open)}>
      <summary>Copy or paste selection text</summary>
      <p id="clipboard-text-help">
        Use this field when browser clipboard access is unavailable. Copy fills it with your selection. Maximum 128 KiB
        of UTF-8 text.
      </p>
      <label htmlFor="clipboard-text">Kinetic selection JSON</label>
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
          Select text
        </button>
        <button id="paste-text" disabled={!canPaste || !state.text.trim()} onClick={onPaste}>
          Paste text
        </button>
      </div>
    </details>
  );
}
