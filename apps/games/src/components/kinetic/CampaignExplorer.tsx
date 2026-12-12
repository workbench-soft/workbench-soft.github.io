import { useState } from 'preact/hooks';
import { CampaignTabs, type CampaignTab } from './CampaignTabs.tsx';
import { CuratedCampaign } from './CuratedCampaign.tsx';
import { GeneratedCampaign } from './GeneratedCampaign.tsx';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import type { GuestProfile } from '../../kinetic/guest-profile-client.ts';
import { CustomCampaign } from './CustomCampaign.tsx';
import type { CampaignBrowserProps } from './campaign-browser-props.ts';
import { profilesVisible } from '../../kinetic/profiles-visible.ts';

type Props = CampaignBrowserProps & { choose: (id: number) => void; close: () => void };

export function CampaignExplorer(props: Props) {
  const [profile, setProfile] = useState<GuestProfile>();
  const [tab, setTab] = useState<CampaignTab>('curated');
  return (
    <>
      <CampaignTabs selected={tab} onSelect={setTab} />
      {profilesVisible() && (
        <GuestProfilePanel room={props.room} eligible={!!props.profileEligible} onProfile={setProfile} />
      )}
      {(['curated', 'generated', 'custom'] as const).map((panel) => (
        <div
          key={panel}
          role="tabpanel"
          id={'campaign-panel-' + panel}
          aria-labelledby={'campaign-tab-' + panel}
          hidden={panel !== tab}
        >
          {panel === 'curated' && tab === panel && (
            <CuratedCampaign
              current={props.current}
              connected={props.connected}
              completed={new Set(props.completed)}
              roomHistory={props.roomHistory}
              profile={profile}
              roomConnected={props.roomConnected}
              records={props.records}
              projects={props.projects}
              onChoose={props.choose}
            />
          )}
          {panel === 'generated' && tab === panel && (
            <GeneratedCampaign connected={props.connected} onChoose={props.choose} />
          )}
          {panel === 'custom' && tab === panel && (
            <CustomCampaign
              room={props.room}
              profileId={profile?.profileId}
              projects={props.projects}
              connected={props.connected}
              onChoose={props.choose}
              onOpen={props.onOpen}
              onSnapshot={props.onSnapshot}
              onBackups={() => {
                props.close();
                props.onBackups();
              }}
            />
          )}
        </div>
      ))}
    </>
  );
}
