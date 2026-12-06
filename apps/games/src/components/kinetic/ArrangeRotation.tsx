import { useLayoutEffect, useState } from 'preact/hooks';
import type { ArrangeOperation } from '../../shared/machine-arrange-command.ts';
import { parseRotationInput } from '../../kinetic/arrange-numeric.ts';

type Props = { enabled: boolean; pending: boolean; context: string; onAction: (operation: ArrangeOperation) => string };
export function ArrangeRotation({ enabled, pending, context, onAction }: Props) {
  const [draft, setDraft] = useState({ context, text: '15' });
  const [dirty, setDirty] = useState(false),
    [message, setMessage] = useState('');
  const changed = draft.context !== context;
  useLayoutEffect(() => {
    if (!changed) return;
    setDraft({ context, text: '15' });
    setDirty(false);
    setMessage(dirty ? 'Selection changed. Unsubmitted rotation was cancelled.' : '');
  }, [changed, context, dirty]);
  return (
    <div class="arrange-rotation">
      <div class="arrange-pair">
        <button
          id="rotate-selection-left"
          disabled={!enabled && !pending}
          aria-disabled={!enabled || undefined}
          aria-label="Rotate selection 15 degrees counterclockwise"
          onClick={() => enabled && onAction({ t: 'rotate', angle: -Math.PI / 12 })}
        >
          ↶ 15°
        </button>
        <button
          id="rotate-selection-right"
          disabled={!enabled && !pending}
          aria-disabled={!enabled || undefined}
          aria-label="Rotate selection 15 degrees clockwise"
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
            setMessage('Enter a finite decimal angle without grouping separators.');
            return;
          }
          const result = onAction({ t: 'rotate', angle: value.angle });
          setMessage((value.clamped ? `Angle limited to ${value.degrees}°. ` : '') + result);
          if (result === 'Selection arrangement sent.') setDirty(false);
        }}
      >
        <label htmlFor="arrange-angle">Rotate by (degrees)</label>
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
          Rotate selection
        </button>
      </form>
      <p id="arrange-rotation-note">
        Rotate around the selection centre. R: 15° clockwise; Shift+R: 15° counterclockwise. Decimal angles are limited
        to −360°…360°. Drag the round handle on the canvas; hold Shift for 15° steps. Escape cancels.
      </p>
      <output id="arrange-status" aria-live="polite">
        {message}
      </output>
    </div>
  );
}
