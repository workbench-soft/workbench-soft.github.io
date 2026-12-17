import { campaignDimension, missionDimension } from '../../kinetic/mission-dimension.ts';
import { SpaceBadge } from './SpaceBadge.tsx';
import { seriesRecommended, seriesProgress, type CampaignSeries } from '../../shared/machine-campaign-series.ts';
import { campaignMissionText } from '../../kinetic/mission-campaign-text.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { mapCopy } from '../../kinetic/map-copy.ts';
import { campaignBrowserCopy } from './campaign-browser-copy.ts';
import { campaignPathCopy } from './campaign-path-copy.ts';
import { campaignSeriesCopy } from './campaign-series-copy.ts';
import { campaignSeriesNames } from './campaign-series-names.ts';
import { useCampaignSkips } from './use-campaign-skips.ts';

type Props = {
  series: CampaignSeries;
  current: number;
  connected: boolean;
  completed: ReadonlySet<number>;
  started?: boolean;
  onChoose: (id: number) => void;
};

export function CampaignPath({ series, current, connected, completed, started, onChoose }: Props) {
  const t = campaignPathCopy();
  const c = campaignBrowserCopy();
  const map = mapCopy();
  const award = campaignSeriesCopy();
  const skips = useCampaignSkips();
  const next = seriesRecommended(series, completed, skips);
  const { done, total } = seriesProgress(series, completed);
  const levels = series.missions.map((mission, index) => ({ mission, number: index + 1 }));
  const history = levels.filter(({ mission }) => completed.has(mission.id));
  const nextNumber = levels.find(({ mission }) => mission.id === next?.id)?.number ?? 1;
  const levelTitle = (number: number, title: string) => fill(t.level, { number }) + ' · ' + title;
  return (
    <div class="campaign-path">
      <h3 id="campaign-selected-title" class="dimension-title">
        {campaignSeriesNames()[series.id]} <SpaceBadge dimension={campaignDimension(series.missions)} />
      </h3>
      <div class="campaign-path-progress">
        <strong>{fill(c.complete, { done, total })}</strong>
        <progress aria-label={map.progress} max={total} value={done} />
      </div>
      {next ? (
        <section class="campaign-path-next" aria-labelledby="campaign-path-title">
          <span class="dimension-title campaign-path-eyebrow">
            {t.next} <SpaceBadge dimension={missionDimension(next.id)} />
          </span>
          <h4 id="campaign-path-title">{levelTitle(nextNumber, campaignMissionText(next).title)}</h4>
          <p>{campaignMissionText(next).twist}</p>
          <button
            type="button"
            class="campaign-path-play"
            data-campaign-path-next={next.id}
            disabled={!connected}
            onClick={() => onChoose(next.id)}
          >
            {current === next.id || done > 0 || started ? map.continue : c.start}
          </button>
        </section>
      ) : (
        <section class="campaign-path-next" aria-labelledby="campaign-path-title">
          <h4 id="campaign-path-title">{t.finished}</h4>
          <strong class="campaign-earned">
            <span aria-hidden="true">🏆</span>
            {award.earned}
          </strong>
        </section>
      )}
      {history.length > 0 && (
        <section class="campaign-path-history" aria-labelledby="campaign-path-history">
          <h4 id="campaign-path-history">{t.completedLevels}</h4>
          <ol class="campaign-path-levels">
            {history.map(({ mission, number }) => {
              const title = campaignMissionText(mission).title;
              return (
                <li key={mission.id} data-campaign-path-completed={mission.id}>
                  <div>
                    <span class="campaign-path-completed">{'✓ ' + c.completed}</span>
                    <strong class="dimension-title">
                      {levelTitle(number, title)} <SpaceBadge dimension={missionDimension(mission.id)} />
                    </strong>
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
