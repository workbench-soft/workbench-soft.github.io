import { campaignDimension } from '../../kinetic/mission-dimension.ts';
import { SpaceBadge } from './SpaceBadge.tsx';
import { CAMPAIGN_SERIES, seriesProgress, type CampaignSeriesId } from '../../shared/machine-campaign-series.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { mapCopy } from '../../kinetic/map-copy.ts';
import { campaignBrowserCopy } from './campaign-browser-copy.ts';
import { campaignSeriesCopy } from './campaign-series-copy.ts';
import { campaignSeriesNames } from './campaign-series-names.ts';

type Props = {
  completed: ReadonlySet<number>;
  started?: ReadonlySet<CampaignSeriesId>;
  onSelect: (id: CampaignSeriesId) => void;
};

export function CampaignSelector({ completed, started, onSelect }: Props) {
  const t = campaignSeriesCopy();
  const names = campaignSeriesNames();
  const c = campaignBrowserCopy();
  const map = mapCopy();
  const rows = CAMPAIGN_SERIES.map((series) => ({
    id: series.id,
    dimension: campaignDimension(series.missions),
    ...seriesProgress(series, completed),
  }));
  const earnedCount = rows.filter((row) => row.earned).length;
  const trophies = fill(t.trophies, { done: earnedCount, total: rows.length });
  return (
    <section class="campaign-selector" aria-labelledby="campaign-list-title">
      <h3 id="campaign-list-title">{t.choose}</h3>
      <p class="campaign-trophy-count" data-campaign-trophies={earnedCount}>
        <span aria-hidden="true">🏆</span>
        {trophies}
      </p>
      <p class="campaign-device-label">{c.device}</p>
      <ul class="campaign-series-list">
        {rows.map(({ id, dimension, done, total, earned }) => (
          <li key={id}>
            <button type="button" class="campaign-series-card" data-campaign-series={id} onClick={() => onSelect(id)}>
              <strong class="dimension-title">
                {names[id]} <SpaceBadge dimension={dimension} />
              </strong>
              <span>{fill(c.complete, { done, total })}</span>
              <span class="campaign-series-meter" aria-hidden="true">
                <span style={{ width: (100 * done) / total + '%' }} />
              </span>
              <span class="campaign-series-action">
                {earned ? t.earned : done > 0 || started?.has(id) ? map.continue : c.start}
                <span aria-hidden="true">{earned ? '🏆' : '→'}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
