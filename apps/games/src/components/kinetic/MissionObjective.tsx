import { MissionGoalDisclosure } from './MissionGoalDisclosure.tsx';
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
import { fill } from '../../kinetic/i18n/define.ts';
import { missionCopy } from './mission-copy.ts';
import { levelText } from '../../kinetic/mission-level-text.ts';
import type { DeliveryCheck } from '../../shared/machine-delivery-checks.ts';
import { deliveryCheckText } from '../../kinetic/delivery-check-copy.ts';

type Props = {
  level: number;
  mission?: Level;
  progress: readonly number[];
  checks?: readonly DeliveryCheck[];
  won: boolean;
  canReplay: boolean;
  onReplay: () => void;
  onCheckpoint: () => Promise<void>;
  onOpenCheckpoints: () => void;
  onSkip?: () => boolean;
};

const emptyChecks: readonly DeliveryCheck[] = [];

export function MissionObjective({
  level,
  mission,
  progress,
  checks = emptyChecks,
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
  const text = levelText(level, mission);
  const t = missionCopy();
  const summary =
    !won && rows.length === 1 && checks.length === 1
      ? deliveryCheckText(checks[0], t.lang)
      : fill(t.progress, { done, total: rows.length });
  return (
    <MissionGoalDisclosure title={own?.title ?? text.title} progress={summary}>
      <p id="objective-copy">{own?.description ?? text.description}</p>
      <TerrainSummary mission={mission} level={level} />
      {world && (
        <p id="objective-world" lang={world.lang}>
          {world.label}: {world.text}
        </p>
      )}
      {rows.length > 0 && (
        <details key={'goals-' + level} lang={t.lang}>
          <summary>{t.details}</summary>
          {rows.length > 1 && <p>{mission.completion === 'accumulate' ? t.accumulate : t.together}</p>}
          <ol class="objective-list">
            {rows.map((row) => (
              <li key={row.index}>
                {row.label}: {row.done ? t.complete : t.pending}
                {rows.length > 1 &&
                  checks
                    .filter((check) => check.index === row.index)
                    .map((check) => <p key={check.index}>{deliveryCheckText(check, t.lang)}</p>)}
                <ObjectiveRequirements requirements={row.requirements} />
              </li>
            ))}
          </ol>
        </details>
      )}
      <MissionHints key={'hint-' + level} level={level} fallback={text.hint} />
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
    </MissionGoalDisclosure>
  );
}
