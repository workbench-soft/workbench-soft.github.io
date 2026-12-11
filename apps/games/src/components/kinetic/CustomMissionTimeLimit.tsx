import { CUSTOM_DRAFT_TICK_LIMIT, CUSTOM_TICKS_PER_SECOND } from '../../shared/machine-custom-time.ts';
import { customAuthoringCopy } from '../../kinetic/custom-authoring-copy.ts';

type Props = { maxTicks?: number; onChange: (maxTicks: number | undefined) => void };

export function CustomMissionTimeLimit({ maxTicks, onChange }: Props) {
  const t = customAuthoringCopy();
  return (
    <label lang={t.lang}>
      {t.timeLimit}
      <select
        name="mission-time-limit"
        value={String(maxTicks ?? CUSTOM_DRAFT_TICK_LIMIT)}
        onChange={(event) => {
          const value = Number(event.currentTarget.value);
          onChange(value === CUSTOM_DRAFT_TICK_LIMIT ? undefined : value);
        }}
      >
        {Array.from({ length: CUSTOM_DRAFT_TICK_LIMIT / CUSTOM_TICKS_PER_SECOND }, (_, i) => i + 1).map((seconds) => (
          <option key={seconds} value={String(seconds * CUSTOM_TICKS_PER_SECOND)}>
            {t.count(t.seconds, seconds)}
          </option>
        ))}
      </select>
    </label>
  );
}
