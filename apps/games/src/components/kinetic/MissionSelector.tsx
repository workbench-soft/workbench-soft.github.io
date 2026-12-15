import { dimensionOf, missionDimension, type Dimension } from '../../kinetic/mission-dimension.ts';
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
        {t.pickerLabel} · {dimensionOf({ space })}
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
        {missionGroups().flatMap((group) =>
          (['2D', '3D'] as const satisfies readonly Dimension[]).flatMap((dimension) => {
            const options = group.options.filter(({ id }) => missionDimension(id) === dimension);
            if (!options.length) return [];
            const groupLabel = group.label + ' · ' + dimension;
            return [
              <optgroup key={groupLabel} label={groupLabel}>
                {options.map(({ id, label }) => (
                  <option key={id} value={String(id)} data-space-dimension={dimension}>
                    {optionTitle(id, label)}
                  </option>
                ))}
              </optgroup>,
            ];
          }),
        )}
        {current && (
          <optgroup label={missionDimension(current.id)}>
            <option key={current.id} value={String(current.id)} data-generated="true">
              {current.label}
            </option>
          </optgroup>
        )}
      </select>
    </>
  );
}
