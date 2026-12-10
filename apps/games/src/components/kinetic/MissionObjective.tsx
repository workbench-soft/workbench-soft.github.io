import { ObjectiveRequirements } from './ObjectiveRequirements.tsx';
import { MissionHints } from './MissionHints.tsx';
import { CampaignRunSummary } from './CampaignRunSummary.tsx';
import { MissionSkip } from './MissionSkip.tsx';
import { curatedMission } from '../../shared/machine-curated-campaign.ts';
import type { Level } from '../../shared/machine-level-types.ts';
import { objectiveRows } from '../../kinetic/objective-model.ts';
import { TerrainSummary } from './TerrainSummary.tsx';
import { worldConditionsLine } from '../../kinetic/world-conditions-copy.ts';
import { walledCopy } from '../../kinetic/walled-copy.ts';

type Props = {
  level: number;
  mission?: Level;
  progress: readonly number[];
  won: boolean;
  canReplay: boolean;
  onReplay: () => void;
  onCheckpoint: () => Promise<void>;
  onOpenCheckpoints: () => void;
  onSkip?: () => boolean;
};

export function MissionObjective({
  level,
  mission,
  progress,
  won,
  canReplay,
  onReplay,
  onCheckpoint,
  onOpenCheckpoints,
  onSkip,
}: Props) {
  if (!mission) return null;
  const rows = objectiveRows(mission, progress, won);
  const done = rows.filter((row) => row.done).length;
  const world = worldConditionsLine(mission);
  const own = walledCopy(mission.title);
  return (
    <div class="objective" id="objective">
      <span class="eyebrow">MISSION OBJECTIVE</span>
      <strong id="objective-title">{own?.title ?? mission.title}</strong>
      <p id="objective-copy">{own?.description ?? mission.description}</p>
      <TerrainSummary mission={mission} level={level} />
      {world && (
        <p id="objective-world" lang={world.lang}>
          {world.label}: {world.text}
        </p>
      )}
      <output id="goal-progress">
        {done} / {rows.length} objectives complete
      </output>
      {rows.length > 0 && (
        <details key={'goals-' + level}>
          <summary>Objective details</summary>
          {rows.length > 1 && (
            <p>
              {mission.completion === 'accumulate'
                ? 'Complete all objectives during the same run; they can finish at different times.'
                : 'Meet all objectives at the same time.'}
            </p>
          )}
          <ol class="objective-list">
            {rows.map((row) => (
              <li key={row.index}>
                {row.label}: {row.done ? 'Complete' : 'Pending'}
                <ObjectiveRequirements requirements={row.requirements} />
              </li>
            ))}
          </ol>
        </details>
      )}
      <MissionHints key={'hint-' + level} level={level} fallback={mission.hint} />
      {onSkip && curatedMission(level) && !won && (
        <MissionSkip key={'skip-' + level} enabled={canReplay} onSkip={onSkip} />
      )}
      {curatedMission(level) && (
        <CampaignRunSummary
          key={'summary-' + level}
          level={level}
          won={won}
          canReplay={canReplay}
          onReplay={onReplay}
          onCheckpoint={onCheckpoint}
          onOpenCheckpoints={onOpenCheckpoints}
        />
      )}
    </div>
  );
}
