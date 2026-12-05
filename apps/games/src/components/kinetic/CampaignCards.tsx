import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../../shared/machine-curated-campaign.ts';
import type { CampaignMission } from '../../shared/machine-curated-types.ts';
import type { CampaignRecord } from '../../kinetic/campaign-notebook.ts';

type Props = {
  missions: CampaignMission[];
  completed: ReadonlySet<number>;
  records: CampaignRecord[];
  current: number;
  connected: boolean;
  onChoose: (id: number) => void;
};
export function CampaignCards({ missions, completed, records, current, connected, onChoose }: Props) {
  return (
    <div class="campaign-chapters">
      {CAMPAIGN_CHAPTERS.map((chapter) => {
        const shown = missions.filter((mission) => mission.chapter === chapter.id);
        if (!shown.length) return null;
        const all = CURATED_CAMPAIGN.filter((mission) => mission.chapter === chapter.id);
        return (
          <section key={chapter.id} aria-labelledby={'campaign-chapter-' + chapter.id}>
            <h3 id={'campaign-chapter-' + chapter.id}>{chapter.title}</h3>
            <p>
              {chapter.description}{' '}
              <span>
                {all.filter((mission) => completed.has(mission.id)).length} / {all.length} complete
              </span>
            </p>
            <div class="campaign-cards">
              {shown.map((mission) => {
                const record = records.find((entry) => entry.level === mission.id);
                return (
                  <article key={mission.id} class="campaign-card" data-campaign-card={mission.id}>
                    <h4>{mission.title}</h4>
                    <p>{mission.twist}</p>
                    <p class="campaign-meta">
                      {mission.difficulty} · About {mission.estimateMinutes} min
                    </p>
                    <p class="campaign-concepts">{mission.concepts.join(' · ')}</p>
                    <p>
                      {completed.has(mission.id) ? 'Completed' : 'Unsolved'}
                      {record ? ' · ' + record.attempts + ' attempts' : ''}
                      {record?.bestParts !== undefined
                        ? ' · Best: ' + record.bestParts + (record.bestParts === 1 ? ' part' : ' parts')
                        : ''}
                    </p>
                    <button
                      type="button"
                      data-campaign-mission={mission.id}
                      aria-current={current === mission.id ? 'step' : undefined}
                      disabled={!connected || current === mission.id}
                      onClick={() => onChoose(mission.id)}
                    >
                      {current === mission.id
                        ? 'Current mission'
                        : completed.has(mission.id)
                          ? 'Replay mission'
                          : 'Start mission'}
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
