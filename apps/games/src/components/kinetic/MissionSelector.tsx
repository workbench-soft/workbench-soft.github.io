import { currentMissionOption, missionGroups } from '../../kinetic/mission-options.ts';

type Props = { level: number; connected: boolean; onChoose: (level: number) => void };

export function MissionSelector({ level, connected, onChoose }: Props) {
  const current = currentMissionOption(level);
  return (
    <>
      <label htmlFor="level">MISSION</label>
      <select
        id="level"
        aria-label="Mission"
        value={String(level)}
        disabled={!connected}
        onChange={(event) => {
          const next = Number(event.currentTarget.value);
          event.currentTarget.value = String(level);
          if (connected && next !== level) onChoose(next);
        }}
      >
        <option value="-1">Free workshop</option>
        {missionGroups.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.map(({ id, label }) => (
              <option key={id} value={String(id)}>
                {label}
              </option>
            ))}
          </optgroup>
        ))}
        {current && (
          <option key={current.id} value={String(current.id)} data-generated="true">
            {current.label}
          </option>
        )}
      </select>
    </>
  );
}
