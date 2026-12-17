import { useRef, useState } from 'preact/hooks';
import { campaignDialogCopy } from './campaign-dialog-copy.ts';
import { CampaignBrowserContent } from './CampaignBrowserContent.tsx';
import type { CampaignBrowserProps } from './campaign-browser-props.ts';

export function CampaignBrowser(props: CampaignBrowserProps) {
  const t = campaignDialogCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const close = () => dialog.current?.close();
  return (
    <>
      <button
        type="button"
        id="campaign-open"
        aria-haspopup="dialog"
        aria-label={t.mapName}
        title={t.mapName}
        onClick={() => {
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
        {opened && <CampaignBrowserContent {...props} close={close} />}
      </dialog>
    </>
  );
}
