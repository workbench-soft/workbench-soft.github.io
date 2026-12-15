import { dimensionOf, missionDimension } from '../../kinetic/mission-dimension.ts';
import type { Space } from '../../shared/machine-space.ts';
import { currentMissionOption, missionGroups } from '../../kinetic/mission-options.ts';
import { missionCopy } from './mission-copy.ts';
import { optionTitle } from '../../kinetic/mission-level-text.ts';

type Props = { level: number; connected: boolean; space?: Space; onChoose: (level: number) => void };

export function MissionSelector({ level, connected, space, onChoose }: Props) {
  const current = currentMissionOption(level);
  const t = missionCopy();
  return (
    <>
      <label htmlFor="level" lang={t.lang}>
        {t.pickerLabel}
      </label>
      <select
        id="level"
        aria-label={t.picker}
        value={String(level)}
        disabled={!connected}
        onChange={(event) => {
          const next = Number(event.currentTarget.value);
          event.currentTarget.value = String(level);
          if (connected && next !== -1 && next !== level) onChoose(next);
        }}
      >
        {level === -1 && (
          <option value="-1" lang={t.lang} disabled>
            {dimensionOf({ space })} · {t.freeWorkshop}
          </option>
        )}
        {missionGroups().map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.map(({ id, label }) => (
              <option key={id} value={String(id)}>
                {missionDimension(id)} · {optionTitle(id, label)}
              </option>
            ))}
          </optgroup>
        ))}
        {current && (
          <option key={current.id} value={String(current.id)} data-generated="true">
            {missionDimension(current.id)} · {current.label}
          </option>
        )}
      </select>
    </>
  );
}
