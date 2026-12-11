import { useRef, useState } from 'preact/hooks';
import { CampaignTabs, type CampaignTab } from './CampaignTabs.tsx';
import { campaignDialogCopy } from './campaign-dialog-copy.ts';
import { CuratedCampaign } from './CuratedCampaign.tsx';
import { GeneratedCampaign } from './GeneratedCampaign.tsx';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import type { GuestProfile } from '../../kinetic/guest-profile-client.ts';
import { CustomCampaign } from './CustomCampaign.tsx';
import type { CampaignBrowserProps } from './campaign-browser-props.ts';

export function CampaignBrowser(props: CampaignBrowserProps) {
  const t = campaignDialogCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [profile, setProfile] = useState<GuestProfile>();
  const [tab, setTab] = useState<CampaignTab>('curated');
  const close = () => dialog.current?.close();
  const choose = (id: number) => {
    props.onChoose(id);
    close();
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
          setProfile(undefined);
          setOpened(true);
          props.onRefresh();
          dialog.current?.showModal();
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
          <h2 id="campaign-title">{t.heading}</h2>
          <button type="button" onClick={close}>
            {t.close}
          </button>
        </div>
        <CampaignTabs selected={tab} onSelect={setTab} />
        <output class="campaign-status">{props.status}</output>
        {opened && <GuestProfilePanel room={props.room} eligible={!!props.profileEligible} onProfile={setProfile} />}
        {(['curated', 'generated', 'custom'] as const).map((panel) => (
          <div
            key={panel}
            role="tabpanel"
            id={'campaign-panel-' + panel}
            aria-labelledby={'campaign-tab-' + panel}
            hidden={panel !== tab}
          >
            {opened && panel === 'curated' && tab === panel && (
              <CuratedCampaign
                current={props.current}
                connected={props.connected}
                completed={new Set(props.completed)}
                roomHistory={props.roomHistory}
                profile={profile}
                roomConnected={props.roomConnected}
                records={props.records}
                projects={props.projects}
                onChoose={choose}
              />
            )}
            {opened && panel === 'generated' && tab === panel && (
              <GeneratedCampaign connected={props.connected} onChoose={choose} />
            )}
            {opened && panel === 'custom' && tab === panel && (
              <CustomCampaign
                room={props.room}
                profileId={profile?.profileId}
                projects={props.projects}
                connected={props.connected}
                onChoose={choose}
                onOpen={props.onOpen}
                onSnapshot={props.onSnapshot}
                onBackups={() => {
                  close();
                  props.onBackups();
                }}
              />
            )}
          </div>
        ))}
      </dialog>
    </>
  );
}
