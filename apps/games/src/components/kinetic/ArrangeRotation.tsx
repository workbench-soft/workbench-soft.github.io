import { useLayoutEffect, useState } from 'preact/hooks';
import type { ArrangeOperation } from '../../shared/machine-arrange-command.ts';
import { parseRotationInput } from '../../kinetic/arrange-numeric.ts';
import { arrangePanelCopy } from './arrange-panel-copy.ts';
import { arrangeCopy } from '../../kinetic/arrange-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = { enabled: boolean; pending: boolean; context: string; onAction: (operation: ArrangeOperation) => string };
export function ArrangeRotation({ enabled, pending, context, onAction }: Props) {
  const [draft, setDraft] = useState({ context, text: '15' });
  const [dirty, setDirty] = useState(false),
    [message, setMessage] = useState('');
  const changed = draft.context !== context;
  const t = arrangePanelCopy();
  useLayoutEffect(() => {
    if (!changed) return;
    setDraft({ context, text: '15' });
    setDirty(false);
    setMessage(dirty ? t.cancelled : '');
  }, [changed, context, dirty, t.cancelled]);
  return (
    <div class="arrange-rotation">
      <div class="arrange-pair">
        <button
          id="rotate-selection-left"
          disabled={!enabled && !pending}
          aria-disabled={!enabled || undefined}
          aria-label={t.rotateLeft}
          onClick={() => enabled && onAction({ t: 'rotate', angle: -Math.PI / 12 })}
        >
          ↶ 15°
        </button>
        <button
          id="rotate-selection-right"
          disabled={!enabled && !pending}
          aria-disabled={!enabled || undefined}
          aria-label={t.rotateRight}
          onClick={() => enabled && onAction({ t: 'rotate', angle: Math.PI / 12 })}
        >
          ↷ 15°
        </button>
      </div>
      <form
        id="arrange-rotation"
        onSubmit={(event) => {
          event.preventDefault();
          if (!enabled || changed) return;
          const value = parseRotationInput(draft.text, navigator.language);
          if (!value) {
            setMessage(t.badAngle);
            return;
          }
          const result = onAction({ t: 'rotate', angle: value.angle });
          setMessage((value.clamped ? fill(t.limited, { deg: value.degrees }) : '') + result);
          if (result === arrangeCopy().sent) setDirty(false);
        }}
      >
        <label htmlFor="arrange-angle">{t.angle}</label>
        <input
          id="arrange-angle"
          type="text"
          inputMode="decimal"
          maxLength={64}
          required
          disabled={!enabled && !pending}
          readOnly={!enabled}
          aria-disabled={!enabled || undefined}
          value={changed ? '15' : draft.text}
          aria-describedby="arrange-rotation-note"
          onInput={(event) => {
            setDraft({ context, text: event.currentTarget.value });
            setDirty(true);
            setMessage('');
          }}
        />
        <button
          id="apply-arrange-angle"
          type="submit"
          disabled={!enabled && !pending}
          aria-disabled={!enabled || undefined}
        >
          {t.rotate}
        </button>
      </form>
      <p id="arrange-rotation-note">{t.rotateHelp}</p>
      <output id="arrange-status" aria-live="polite">
        {message}
      </output>
    </div>
  );
}
