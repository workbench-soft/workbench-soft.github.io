import { campaignDimension, missionDimension } from '../../kinetic/mission-dimension.ts';
import { SpaceBadge } from './SpaceBadge.tsx';
import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../../shared/machine-curated-campaign.ts';
import type { CampaignMission } from '../../shared/machine-curated-types.ts';
import type { CampaignRecord } from '../../kinetic/campaign-notebook.ts';
import { chapterCopy } from '../../kinetic/chapter-copy.ts';
import { MissionStarsLine } from './MissionStarsLine.tsx';
import { difficultyName, mapCopy } from '../../kinetic/map-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { campaignBrowserCopy } from './campaign-browser-copy.ts';
import { countText } from './count-text.ts';
import { campaignMissionText } from '../../kinetic/mission-campaign-text.ts';

type Props = {
  missions: CampaignMission[];
  completed: ReadonlySet<number>;
  records: CampaignRecord[];
  skips: readonly number[];
  current: number;
  connected: boolean;
  onChoose: (id: number) => void;
};
export function CampaignCards({ missions, completed, records, skips, current, connected, onChoose }: Props) {
  const t = mapCopy();
  const c = campaignBrowserCopy();
  return (
    <div class="campaign-chapters">
      {CAMPAIGN_CHAPTERS.map((chapter) => {
        const shown = missions.filter((mission) => mission.chapter === chapter.id);
        if (!shown.length) return null;
        const all = CURATED_CAMPAIGN.filter((mission) => mission.chapter === chapter.id);
        return (
          <section key={chapter.id} aria-labelledby={'campaign-chapter-' + chapter.id}>
            <h3 id={'campaign-chapter-' + chapter.id} class="dimension-title">
              {chapterCopy(chapter.id).title} <SpaceBadge dimension={campaignDimension(all)} />
            </h3>
            <p>
              {chapterCopy(chapter.id).description}{' '}
              <span>
                {fill(c.complete, {
                  done: all.filter((mission) => completed.has(mission.id)).length,
                  total: all.length,
                })}
              </span>
            </p>
            <div class="campaign-cards">
              {shown.map((mission) => {
                const record = records.find((entry) => entry.level === mission.id);
                return (
                  <article key={mission.id} class="campaign-card" data-campaign-card={mission.id}>
                    <h4 class="dimension-title">
                      {campaignMissionText(mission).title} <SpaceBadge dimension={missionDimension(mission.id)} />
                    </h4>
                    <p>{campaignMissionText(mission).twist}</p>
                    <p class="campaign-meta">
                      {difficultyName(t, mission.difficulty)} · {fill(t.minutes, { minutes: mission.estimateMinutes })}
                    </p>
                    <p class="campaign-concepts">{mission.concepts.join(' · ')}</p>
                    <MissionStarsLine
                      solved={completed.has(mission.id)}
                      skipped={skips.includes(mission.id)}
                      par={mission.par}
                      record={record}
                    />
                    <p>
                      {completed.has(mission.id) ? c.completed : c.unsolved}
                      {record ? ' · ' + countText(t.lang, record.attempts, c.attempts) : ''}
                      {record?.bestParts !== undefined ? ' · ' + countText(t.lang, record.bestParts, c.best) : ''}
                    </p>
                    <button
                      type="button"
                      data-campaign-mission={mission.id}
                      aria-current={current === mission.id ? 'step' : undefined}
                      disabled={!connected || current === mission.id}
                      onClick={() => onChoose(mission.id)}
                    >
                      {current === mission.id ? c.current : completed.has(mission.id) ? c.replay : c.start}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
