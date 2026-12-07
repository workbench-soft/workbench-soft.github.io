import type { RoomCampaignHistory } from '../../kinetic/room-campaign-history.ts';

import type { GuestProfile } from '../../kinetic/guest-profile-client.ts';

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
  return (
    <div class="campaign-filters">
      <label>
        <span id="campaign-progress-scope-label">Progress view</span>
        <select
          aria-labelledby="campaign-progress-scope-label"
          value={profileSelected ? 'profile' : shared ? 'workshop' : 'device'}
          onChange={(event) => {
            if (event.currentTarget.value === 'profile') onProfile?.();
            else onChange(event.currentTarget.value === 'workshop');
          }}
        >
          <option value="device">On this device</option>
          {profile && <option value="profile">Verified guest profile</option>}
          <option value="workshop" disabled={!history}>
            In this workshop
          </option>
        </select>
      </label>
      {shared && (
        <output>
          {history?.stale || !connected ? 'Last synchronized workshop history. ' : 'Shared workshop history. '}
          Workshop completions are not personal achievements.
        </output>
      )}
      {profileSelected && (
        <output>Verified profile completions only. Local results and workshop history stay separate.</output>
      )}
      {!history && <p>Shared workshop history is not available.</p>}
    </div>
  );
}
