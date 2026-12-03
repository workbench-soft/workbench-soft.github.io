import { useLayoutEffect, useState } from 'preact/hooks';
import type { PoseSnapshot, PoseValues } from '../../kinetic/precise-model.ts';

type Props = {
  pose: PoseSnapshot;
  enabled: boolean;
  onApply: (key: string, values: PoseValues) => string;
};

const fields = [
  { id: 'precise-x', label: 'X (px)', min: -8192, max: 8192 },
  { id: 'precise-y', label: 'Y (px)', min: -8192, max: 8192 },
  { id: 'precise-angle', label: 'Rotation (degrees)' },
];

export function PrecisePanel({ pose, enabled, onApply }: Props) {
  const [draft, setDraft] = useState(pose);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState('');
  const changed = draft.key !== pose.key;
  const values = changed ? pose.values : draft.values;

  useLayoutEffect(() => {
    if (!changed) return;
    setDraft(pose);
    setStatus(dirty ? 'Position changed. Unsubmitted values were refreshed.' : '');
    setDirty(false);
  }, [changed, dirty, pose]);

  return (
    <details class="precise-panel">
      <summary>Precise position and rotation</summary>
      <form
        id="precise-edit"
        onSubmit={(event) => {
          event.preventDefault();
          if (!enabled || changed) return;
          const message = onApply(pose.key, values);
          setStatus(message);
          if (message === 'Position change sent.') setDirty(false);
        }}
      >
        {fields.map(({ id, label, min, max }, index) => (
          <div class="precise-field" key={id}>
            <label htmlFor={id}>{label}</label>
            <input
              id={id}
              type="number"
              min={min}
              max={max}
              step="any"
              required
              disabled={!enabled}
              value={values[index]}
              onInput={(event) => {
                const next: PoseValues = [...values];
                next[index] = event.currentTarget.value;
                setDraft({ key: pose.key, values: next });
                setDirty(true);
                setStatus('');
              }}
            />
          </div>
        ))}
        <button id="apply-pose" type="submit" disabled={!enabled}>
          Apply position
        </button>
        <output id="precise-status">{status}</output>
      </form>
    </details>
  );
}
