import { useLayoutEffect, useState } from 'preact/hooks';
import { preciseCopy } from '../../kinetic/precise-copy.ts';
import { refreshStatus } from '../../kinetic/precise-refresh.ts';
import { poseFieldError, type PoseSnapshot, type PoseValues, type PoseChanges } from '../../kinetic/precise-model.ts';

type Props = {
  pose: PoseSnapshot;
  enabled: boolean;
  locale?: string;
  saveBlocked?: string;
  onApply: (key: string, values: PoseValues, changes: PoseChanges) => string;
};

const fields = ['precise-x', 'precise-y', 'precise-angle'];

export function PrecisePanel({ pose, enabled, onApply, locale, saveBlocked = '' }: Props) {
  const copy = preciseCopy(locale);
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
    setStatus((current) => refreshStatus(draft, pose, dirty, copy.lang, current));
    setDirty(false);
    setInvalid(-1);
    setChanges([false, false, false]);
  }, [changed, dirty, pose, draft, copy.lang]);

  return (
    <details class="precise-panel" lang={copy.lang}>
      <summary>{copy.title}</summary>
      <form
        id="precise-edit"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!enabled || changed || saveBlocked) return;
          const index = values.findIndex((value, i) => changes[i] && poseFieldError(value, i, copy.lang));
          setInvalid(index);
          if (index !== -1) {
            setStatus(copy.fields[index] + ': ' + poseFieldError(values[index], index, copy.lang));
            event.currentTarget.querySelector<HTMLInputElement>('#' + fields[index])?.focus();
            return;
          }
          const message = onApply(pose.key, values, changes);
          setStatus(message);
          if (message === copy.sent || message === copy.unchanged) setDirty(false);
          if (message === copy.unchanged) {
            setDraft(pose);
            setChanges([false, false, false]);
          }
        }}
      >
        <p id="precise-number-help">{copy.help}</p>
        {fields.map((id, index) => (
          <div class="precise-field" key={id}>
            <label htmlFor={id}>{copy.fields[index]}</label>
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
        <button
          id="apply-pose"
          type="submit"
          disabled={!enabled || !!saveBlocked}
          aria-describedby={saveBlocked ? 'precise-save-status' : undefined}
        >
          {copy.apply}
        </button>
        <output id="precise-status">{status}</output>
        <span id="precise-save-status">{saveBlocked}</span>
      </form>
    </details>
  );
}
