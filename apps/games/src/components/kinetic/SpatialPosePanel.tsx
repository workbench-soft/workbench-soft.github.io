import { useState } from 'preact/hooks';
import {
  POSE_FIELDS,
  readField,
  stepField,
  writeField,
  type FieldResult,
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
  saveBlocked?: string;
  gridStep?: number;
  /** Sends the new pose; false when the editor refused it and its notice says why. */
  onApply: (pose: Pose) => boolean;
};

/** Exact x, y, z, yaw, pitch and roll of the selected part in a spatial mission. */
export function SpatialPosePanel(props: Props) {
  const { pose, summary, enabled, locale, onApply, saveBlocked = '', gridStep = 12 } = props;
  const copy = spatialCopy(locale);
  const [status, setStatus] = useState('');
  const apply = (field: PoseField, input: HTMLInputElement, result: FieldResult, stepping = false) => {
    if (!pose) return;
    if (!enabled || saveBlocked) {
      input.value = String(readField(pose, field));
      return;
    }
    const error = 'pose' in result ? '' : copy.fieldError(result);
    input.setAttribute('aria-invalid', String(!!error));
    setStatus(error ? `${copy.fields[field]}: ${error}` : '');
    // A refused edit shows the pose the room still holds, not the typed one.
    if ('pose' in result) {
      const accepted = onApply(result.pose);
      if (!accepted || stepping) input.value = String(readField(accepted ? result.pose : pose, field));
    }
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
              readOnly={!!saveBlocked}
              aria-keyshortcuts="ArrowUp ArrowDown"
              aria-describedby={saveBlocked ? 'spatial-pose-save-status' : undefined}
              onChange={(event) => {
                if (pose) apply(field, event.currentTarget, writeField(pose, field, event.currentTarget.value));
              }}
              onKeyDown={(event) => {
                if (!pose || !enabled || saveBlocked || event.altKey || event.ctrlKey || event.metaKey) return;
                if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
                event.preventDefault();
                const direction = event.key === 'ArrowUp' ? 1 : -1;
                apply(field, event.currentTarget, stepField(pose, field, direction, gridStep), true);
              }}
            />
          </label>
        ))}
      </form>
      <output id="spatial-pose-save-status" aria-live="polite">
        {saveBlocked}
      </output>
      <p role="alert">{status}</p>
      <p class="precise-hint">{copy.keys}</p>
      <p class="precise-hint">{copy.heightHandle}</p>
    </details>
  );
}
