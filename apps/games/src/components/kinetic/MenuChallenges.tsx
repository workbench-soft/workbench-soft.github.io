import { SpaceBadge } from './SpaceBadge.tsx';
import { LEVELS } from '../../shared/machine-levels.ts';
import { optionTitle } from '../../kinetic/mission-level-text.ts';
import { missionMenuCopy } from '../../kinetic/mission-menu-copy.ts';
import { customWorkshopsCopy } from '../../kinetic/custom-workshops-copy.ts';
import { GeneratedCampaign } from './GeneratedCampaign.tsx';
import { CustomMissionDraftEntry } from './CustomMissionDraftEntry.tsx';
import { CustomPlayerEntry } from './CustomPlayerEntry.tsx';

type Props = { connected: boolean; onChoose: (id: number) => void };

export function MenuChallenges({ connected, onChoose }: Props) {
  return (
    <>
      <GeneratedCampaign connected={connected} onChoose={onChoose} />
      <details>
        <summary>{missionMenuCopy().classic}</summary>
        <div class="campaign-actions">
          {LEVELS.map((level, id) => (
            <button key={level.title} type="button" disabled={!connected} onClick={() => onChoose(id)}>
              <SpaceBadge dimension="2D" /> {optionTitle(id, level.title)}
            </button>
          ))}
        </div>
      </details>
      <details>
        <summary>{customWorkshopsCopy().heading}</summary>
        <CustomMissionDraftEntry />
        <CustomPlayerEntry />
      </details>
    </>
  );
}
