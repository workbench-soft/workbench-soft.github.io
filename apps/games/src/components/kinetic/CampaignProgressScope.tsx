import type { RoomCampaignHistory } from '../../kinetic/room-campaign-history.ts';

import type { GuestProfile } from '../../kinetic/guest-profile-client.ts';
import { campaignBrowserCopy } from './campaign-browser-copy.ts';

type Props = {
  shared: boolean;
  history?: RoomCampaignHistory;
  connected: boolean;
  profile?: GuestProfile;
  profileSelected?: boolean;
  onProfile?: () => void;
  onChange: (shared: boolean) => void;
};
export function CampaignProgressScope(props: Props) {
  const { shared, history, connected, onChange, profile, profileSelected, onProfile } = props;
  const t = campaignBrowserCopy();
  return (
    <div class="campaign-filters">
      <label>
        <span id="campaign-progress-scope-label">{t.progressView}</span>
        <select
          aria-labelledby="campaign-progress-scope-label"
          value={profileSelected ? 'profile' : shared ? 'workshop' : 'device'}
          onChange={(event) => {
            if (event.currentTarget.value === 'profile') onProfile?.();
            else onChange(event.currentTarget.value === 'workshop');
          }}
        >
          <option value="device">{t.device}</option>
          {profile && <option value="profile">{t.profile}</option>}
          <option value="workshop" disabled={!history}>
            {t.workshop}
          </option>
        </select>
      </label>
      {shared && <output>{(history?.stale || !connected ? t.lastSync : t.sharedHistory) + t.notPersonal}</output>}
      {profileSelected && <output>{t.profileOnly}</output>}
      {!history && <p>{t.noHistory}</p>}
    </div>
  );
}
