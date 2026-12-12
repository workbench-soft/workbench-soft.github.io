import { CURATED_CAMPAIGN } from '../../shared/machine-curated-campaign.ts';
import { recommendedPathMission } from '../../kinetic/campaign-map-model.ts';
import { campaignMissionText } from '../../kinetic/mission-campaign-text.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { mapCopy } from '../../kinetic/map-copy.ts';
import { campaignBrowserCopy } from './campaign-browser-copy.ts';
import { campaignPathCopy } from './campaign-path-copy.ts';
import { useCampaignSkips } from './use-campaign-skips.ts';

type Props = {
  current: number;
  connected: boolean;
  completed: ReadonlySet<number>;
  onChoose: (id: number) => void;
};

export function CampaignPath({ current, connected, completed, onChoose }: Props) {
  const t = campaignPathCopy();
  const c = campaignBrowserCopy();
  const map = mapCopy();
  const skips = useCampaignSkips();
  const next = recommendedPathMission(completed, skips);
  const levels = CURATED_CAMPAIGN.map((mission, index) => ({ mission, number: index + 1 }));
  const done = levels.filter(({ mission }) => completed.has(mission.id));
  const nextNumber = levels.find(({ mission }) => mission.id === next?.id)?.number ?? 1;
  return (
    <div class="campaign-path">
      <div class="campaign-path-progress">
        <strong>{fill(c.complete, { done: done.length, total: levels.length })}</strong>
        <progress aria-label={map.progress} max={levels.length} value={done.length} />
      </div>
      {next ? (
        <section class="campaign-path-next" aria-labelledby="campaign-path-title">
          <span class="campaign-path-eyebrow">{t.next}</span>
          <h3 id="campaign-path-title">
            {fill(t.level, { number: nextNumber })} · {campaignMissionText(next).title}
          </h3>
          <p>{campaignMissionText(next).twist}</p>
          <button
            type="button"
            class="campaign-path-play"
            data-campaign-path-next={next.id}
            disabled={!connected}
            onClick={() => onChoose(next.id)}
          >
            {current === next.id ? map.continue : c.start}
          </button>
        </section>
      ) : (
        <h3 class="campaign-path-next">{t.finished}</h3>
      )}
      {done.length > 0 && (
        <section class="campaign-path-history" aria-labelledby="campaign-path-history">
          <h3 id="campaign-path-history">{t.completedLevels}</h3>
          <ol class="campaign-path-levels">
            {done.map(({ mission, number }) => {
              const title = campaignMissionText(mission).title;
              return (
                <li key={mission.id} data-campaign-path-completed={mission.id}>
                  <div>
                    <span class="campaign-path-completed">✓ {c.completed}</span>
                    <strong>{fill(t.level, { number })} · {title}</strong>
                  </div>
                  <button
                    type="button"
                    disabled={!connected}
                    onClick={() => onChoose(mission.id)}
                    aria-label={c.replay + ': ' + title}
                  >
                    {c.replay}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
