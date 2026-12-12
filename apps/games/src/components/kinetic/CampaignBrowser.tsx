import { useRef, useState } from 'preact/hooks';
import { campaignDialogCopy } from './campaign-dialog-copy.ts';
import { campaignPathCopy } from './campaign-path-copy.ts';
import { campaignNotebookCopy } from '../../kinetic/campaign-notebook-copy.ts';
import { CampaignPath } from './CampaignPath.tsx';
import { CampaignExplorer } from './CampaignExplorer.tsx';
import type { CampaignBrowserProps } from './campaign-browser-props.ts';

export function CampaignBrowser(props: CampaignBrowserProps) {
  const t = campaignDialogCopy();
  const path = campaignPathCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [explore, setExplore] = useState(false);
  const close = () => dialog.current?.close();
  const choose = (id: number) => {
    if (!props.connected) return;
    if (id === props.current) {
      if (props.completed.includes(id)) props.onReplayCurrent?.();
      close();
    } else if (props.onChoose(id)) close();
  };
  return (
    <>
      <button
        type="button"
        id="campaign-open"
        aria-haspopup="dialog"
        aria-label={t.mapName}
        title={t.mapName}
        onClick={() => {
          setExplore(false);
          setOpened(true);
          props.onRefresh();
          dialog.current?.showModal();
          if (dialog.current) dialog.current.scrollTop = 0;
        }}
      >
        <span class="expanded-header-label" aria-hidden="true">
          {t.campaign}
        </span>
        <span class="compact-header-label" aria-hidden="true">
          {t.map}
        </span>
      </button>
      <dialog onClose={() => setOpened(false)} ref={dialog} class="campaign-dialog" aria-labelledby="campaign-title">
        <div class="campaign-dialog-head">
          <h2 id="campaign-title">{t.campaign}</h2>
          <button type="button" onClick={close}>
            {t.close}
          </button>
        </div>
        {opened && (
          <>
            {(explore || props.progressState !== 'stored') && (
              <output class="campaign-status">{campaignNotebookCopy()[props.progressState]}</output>
            )}
            {!explore && props.progressState !== 'loading' && (
              <CampaignPath {...props} completed={new Set(props.completed)} onChoose={choose} />
            )}
            <button
              type="button"
              class="campaign-explorer-toggle"
              aria-expanded={explore}
              aria-controls="campaign-explorer"
              onClick={() => {
                setExplore(!explore);
                if (dialog.current) dialog.current.scrollTop = 0;
              }}
            >
              {explore ? path.back : path.explore}
            </button>
            <div id="campaign-explorer" hidden={!explore}>
              {explore && <CampaignExplorer {...props} choose={choose} close={close} />}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
