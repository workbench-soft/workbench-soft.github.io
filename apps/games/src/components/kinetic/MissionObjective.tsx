import type { Level } from '../../shared/machine-level-types.ts';
import { objectiveRows } from '../../kinetic/objective-model.ts';

type Props = { level: number; mission?: Level; progress: readonly number[]; won: boolean };

export function MissionObjective({ level, mission, progress, won }: Props) {
  if (!mission) return null;
  const rows = objectiveRows(mission, progress, won);
  const done = rows.filter((row) => row.done).length;
  return (
    <div class="objective" id="objective">
      <span class="eyebrow">MISSION OBJECTIVE</span>
      <strong id="objective-title">{mission.title}</strong>
      <p id="objective-copy">{mission.description}</p>
      <output id="goal-progress">
        {done} / {rows.length} objectives complete
      </output>
      {rows.length > 1 && (
        <details key={'goals-' + level}>
          <summary>Objective details</summary>
          <ol class="objective-list">
            {rows.map((row) => (
              <li key={row.index}>
                {row.label}: {row.done ? 'Complete' : 'Pending'}
              </li>
            ))}
          </ol>
        </details>
      )}
      <details id="mission-hint" key={'hint-' + level} hidden={!mission.hint}>
        <summary>Need a hint?</summary>
        <p id="hint-copy">{mission.hint ?? ''}</p>
      </details>
    </div>
  );
}
