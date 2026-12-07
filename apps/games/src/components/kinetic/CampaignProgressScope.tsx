import type { RoomCampaignHistory } from '../../kinetic/room-campaign-history.ts';

type Props = {
  shared: boolean;
  history?: RoomCampaignHistory;
  connected: boolean;
  onChange: (shared: boolean) => void;
};
export function CampaignProgressScope({ shared, history, connected, onChange }: Props) {
  return (
    <div class="campaign-filters">
      <label>
        <span id="campaign-progress-scope-label">Progress view</span>
        <select
          aria-labelledby="campaign-progress-scope-label"
          value={shared ? 'workshop' : 'device'}
          onChange={(event) => onChange(event.currentTarget.value === 'workshop')}
        >
          <option value="device">On this device</option>
          <option value="workshop" disabled={!history}>
            In this workshop
          </option>
        </select>
      </label>
      {shared && (
        <p role="status">
          {history?.stale || !connected ? 'Last synchronized workshop history. ' : 'Shared workshop history. '}
          Workshop completions are not personal achievements.
        </p>
      )}
      {!history && <p>Shared workshop history is not available.</p>}
    </div>
  );
}
