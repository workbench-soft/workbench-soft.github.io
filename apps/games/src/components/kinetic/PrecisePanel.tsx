import { useLayoutEffect, useState } from 'preact/hooks';
import { poseFieldError, type PoseSnapshot, type PoseValues, type PoseChanges } from '../../kinetic/precise-model.ts';

type Props = {
  pose: PoseSnapshot;
  enabled: boolean;
  onApply: (key: string, values: PoseValues, changes: PoseChanges) => string;
};

const fields = [
  { id: 'precise-x', label: 'X (px)' },
  { id: 'precise-y', label: 'Y (px)', min: -8192, max: 8192 },
  { id: 'precise-angle', label: 'Rotation (degrees)' },
];

export function PrecisePanel({ pose, enabled, onApply }: Props) {
  const [draft, setDraft] = useState(pose);
  const [dirty, setDirty] = useState(false);
  const [changes, setChanges] = useState<PoseChanges>([false, false, false]);
  const [status, setStatus] = useState('');
  const [invalid, setInvalid] = useState(-1);
  const changed = draft.key !== pose.key;
  const values = changed ? pose.values : draft.values;

  useLayoutEffect(() => {
    if (!changed) return;
    setDraft(pose);
    setStatus(dirty ? 'Position changed. Unsubmitted values were refreshed.' : '');
    setDirty(false);
    setInvalid(-1);
    setChanges([false, false, false]);
  }, [changed, dirty, pose]);

  return (
    <details class="precise-panel">
      <summary>Precise position and rotation</summary>
      <form
        id="precise-edit"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!enabled || changed) return;
          const index = values.findIndex((value, i) => changes[i] && poseFieldError(value, i));
          setInvalid(index);
          if (index !== -1) {
            setStatus(fields[index].label + ': ' + poseFieldError(values[index], index));
            event.currentTarget.querySelector<HTMLInputElement>('#' + fields[index].id)?.focus();
            return;
          }
          const message = onApply(pose.key, values, changes);
          setStatus(message);
          if (message === 'Position change sent.') setDirty(false);
        }}
      >
        <p id="precise-number-help">Use a decimal point or comma, without thousands separators.</p>
        {fields.map(({ id, label }, index) => (
          <div class="precise-field" key={id}>
            <label htmlFor={id}>{label}</label>
            <input
              id={id}
              type="text"
              inputMode="decimal"
              aria-invalid={invalid === index}
              aria-describedby={invalid === index ? 'precise-number-help precise-status' : 'precise-number-help'}
              required
              disabled={!enabled}
              value={values[index]}
              onInput={(event) => {
                const next: PoseValues = [...values];
                next[index] = event.currentTarget.value;
                const edited: PoseChanges = [...changes];
                edited[index] = true;
                setChanges(edited);
                setDraft({ key: pose.key, values: next });
                setDirty(true);
                setInvalid(-1);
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
