import { useState } from 'preact/hooks';
import {
  POSE_FIELDS,
  readField,
  writeField,
  type Pose,
  type PoseField,
} from '../../kinetic/spatial/inspector-fields.ts';
import { spatialCopy } from '../../kinetic/spatial/spatial-copy.ts';

type Props = {
  /** Selected part's pose, or null with nothing selected. */
  pose: Pose | null;
  /** Spoken summary of the selected part: height, depth and facing. */
  summary: string;
  enabled: boolean;
  locale?: string;
  /** Sends the new pose; false when the editor refused it and its notice says why. */
  onApply: (pose: Pose) => boolean;
};

/** Exact x, y, z, yaw, pitch and roll of the selected part in a spatial mission. */
export function SpatialPosePanel({ pose, summary, enabled, locale, onApply }: Props) {
  const copy = spatialCopy(locale);
  const [status, setStatus] = useState('');
  const apply = (field: PoseField, input: HTMLInputElement) => {
    if (!pose) return;
    const result = writeField(pose, field, input.value);
    const error = 'pose' in result ? '' : copy.fieldError(result);
    input.setAttribute('aria-invalid', String(!!error));
    setStatus(error ? `${copy.fields[field]}: ${error}` : '');
    // A refused edit shows the pose the room still holds, not the typed one.
    if ('pose' in result && !onApply(result.pose)) input.value = String(readField(pose, field));
  };
  return (
    <details class="precise-panel" lang={copy.lang} open>
      <summary>{copy.viewMenu}</summary>
      <output id="spatial-pose-summary" aria-live="polite">
        {summary}
      </output>
      <form id="spatial-pose" noValidate onSubmit={(event) => event.preventDefault()}>
        {POSE_FIELDS.map((field) => (
          <label key={field} class="precise-field">
            <span>{copy.fields[field]}</span>
            <input
              id={`spatial-${field}`}
              key={pose ? `${field}:${readField(pose, field)}` : field}
              type="text"
              inputMode="decimal"
              defaultValue={pose ? String(readField(pose, field)) : ''}
              disabled={!enabled || !pose}
              onChange={(event) => apply(field, event.currentTarget)}
            />
          </label>
        ))}
      </form>
      <p role="alert">{status}</p>
      <p class="precise-hint">{copy.keys}</p>
      <p class="precise-hint">{copy.heightHandle}</p>
    </details>
  );
}
