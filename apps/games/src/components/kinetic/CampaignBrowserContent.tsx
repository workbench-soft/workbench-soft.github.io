import { useLayoutEffect, useState } from 'preact/hooks';
import { CAMPAIGN_SERIES, type CampaignSeriesId } from '../../shared/machine-campaign-series.ts';
import { campaignNotebookCopy } from '../../kinetic/campaign-notebook-copy.ts';
import { startedCampaigns } from '../../kinetic/campaign-session.ts';
import { campaignPathCopy } from './campaign-path-copy.ts';
import { campaignSeriesCopy } from './campaign-series-copy.ts';
import { CampaignSelector } from './CampaignSelector.tsx';
import { CampaignPath } from './CampaignPath.tsx';
import { CampaignExplorer } from './CampaignExplorer.tsx';
import { useCampaignLaunch } from './use-campaign-launch.ts';
import type { CampaignBrowserProps } from './campaign-browser-props.ts';

type Props = CampaignBrowserProps & { close: () => void };

export function CampaignBrowserContent(props: Props) {
  const path = campaignPathCopy();
  const copy = campaignSeriesCopy();
  const [selected, setSelected] = useState<CampaignSeriesId>();
  const [explore, setExplore] = useState(false);
  const { pending, failed, play } = useCampaignLaunch(props);
  const series = CAMPAIGN_SERIES.find((entry) => entry.id === selected);
  const completed = new Set(props.completed);
  const started = startedCampaigns(props.room, props.current);
  useLayoutEffect(() => {
    document.getElementById(selected ? 'campaign-back-to-list' : 'campaign-list-title')?.focus();
  }, [selected, props.progressState]);

  const choose = (id: number) => {
    if (!props.connected || pending) return;
    if (id === props.current) {
      if (props.completed.includes(id)) props.onReplayCurrent?.();
      props.close();
    } else if (props.onChoose(id)) props.close();
  };

  return (
    <>
      {(explore || props.progressState !== 'stored') && (
        <output class="campaign-status">{campaignNotebookCopy()[props.progressState]}</output>
      )}
      {failed && <p role="alert">{copy.launchFailed}</p>}
      {pending && <output>{copy.starting}</output>}
      {!explore && props.progressState !== 'loading' && (
        <>
          {series ? (
            <>
              <button
                id="campaign-back-to-list"
                type="button"
                disabled={pending}
                onClick={() => setSelected(undefined)}
              >
                {copy.all}
              </button>
              <CampaignPath
                series={series}
                current={props.current}
                connected={props.connected && !pending}
                completed={completed}
                started={started.has(series.id)}
                onChoose={(id) => void play(id)}
              />
            </>
          ) : (
            <CampaignSelector completed={completed} started={started} onSelect={setSelected} />
          )}
        </>
      )}
      <button
        type="button"
        class="campaign-explorer-toggle"
        aria-expanded={explore}
        aria-controls="campaign-explorer"
        disabled={pending}
        onClick={() => setExplore(!explore)}
      >
        {explore ? path.back : path.explore}
      </button>
      <div id="campaign-explorer" hidden={!explore}>
        {explore && <CampaignExplorer {...props} choose={choose} close={props.close} />}
      </div>
    </>
  );
}
