import { useCampaignSelection } from './use-campaign-selection.ts';
import { CAMPAIGN_SERIES } from '../../shared/machine-campaign-series.ts';
import { campaignIds } from '../../shared/machine-curated-campaign.ts';
import type { MenuData } from '../../kinetic/menu-data.ts';
import { menuCopy } from '../../kinetic/menu-copy.ts';
import { CampaignSelector } from './CampaignSelector.tsx';
import { CampaignPath } from './CampaignPath.tsx';
import { campaignSeriesCopy } from './campaign-series-copy.ts';

type Props = { data: MenuData; busy: boolean; onChoose: (level: number) => void };

export function MenuCampaigns({ data, busy, onChoose }: Props) {
  const [selected, setSelected] = useCampaignSelection();
  const series = CAMPAIGN_SERIES.find((entry) => entry.id === selected);
  const t = campaignSeriesCopy();
  if (!data.completed) return <p role="alert">{menuCopy().progressUnavailable}</p>;
  const completed = campaignIds(data.completed);
  if (!series) return <CampaignSelector completed={completed} started={data.started} onSelect={setSelected} />;
  return (
    <>
      <button id="campaign-back-to-list" type="button" disabled={busy} onClick={() => setSelected(undefined)}>
        {t.all}
      </button>
      <CampaignPath
        series={series}
        current={-1}
        connected={!busy}
        completed={completed}
        started={data.started.has(series.id)}
        onChoose={onChoose}
      />
    </>
  );
}
