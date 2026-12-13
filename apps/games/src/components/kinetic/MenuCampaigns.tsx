import { useLayoutEffect, useState } from 'preact/hooks';
import { CAMPAIGN_SERIES, type CampaignSeriesId } from '../../shared/machine-campaign-series.ts';
import type { MenuData } from '../../kinetic/menu-data.ts';
import { menuCopy } from '../../kinetic/menu-copy.ts';
import { CampaignSelector } from './CampaignSelector.tsx';
import { CampaignPath } from './CampaignPath.tsx';
import { campaignSeriesCopy } from './campaign-series-copy.ts';

type Props = { data: MenuData; busy: boolean; onChoose: (level: number) => void };

export function MenuCampaigns({ data, busy, onChoose }: Props) {
  const [selected, setSelected] = useState<CampaignSeriesId>();
  const series = CAMPAIGN_SERIES.find((entry) => entry.id === selected);
  const t = campaignSeriesCopy();
  useLayoutEffect(() => {
    document.getElementById(selected ? 'campaign-back-to-list' : 'campaign-list-title')?.focus();
  }, [selected]);
  if (!data.completed) return <p role="alert">{menuCopy().progressUnavailable}</p>;
  if (!series) return <CampaignSelector completed={data.completed} started={data.started} onSelect={setSelected} />;
  return (
    <>
      <button id="campaign-back-to-list" type="button" disabled={busy} onClick={() => setSelected(undefined)}>
        {t.all}
      </button>
      <CampaignPath
        series={series}
        current={-1}
        connected={!busy}
        completed={data.completed}
        started={data.started.has(series.id)}
        onChoose={onChoose}
      />
    </>
  );
}
