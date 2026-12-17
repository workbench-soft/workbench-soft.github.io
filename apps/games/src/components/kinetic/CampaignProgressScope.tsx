import type { RoomCampaignHistory } from '../../kinetic/room-campaign-history.ts';
import { campaignBrowserCopy } from './campaign-browser-copy.ts';

type Props = {
  shared: boolean;
  history?: RoomCampaignHistory;
  connected: boolean;
  onChange: (shared: boolean) => void;
};
export function CampaignProgressScope({ shared, history, connected, onChange }: Props) {
  const t = campaignBrowserCopy();
  return (
    <div class="campaign-filters">
      <label>
        <span id="campaign-progress-scope-label">{t.progressView}</span>
        <select
          aria-labelledby="campaign-progress-scope-label"
          value={shared ? 'workshop' : 'device'}
          onChange={(event) => onChange(event.currentTarget.value === 'workshop')}
        >
          <option value="device">{t.device}</option>
          <option value="workshop" disabled={!history}>
            {t.workshop}
          </option>
        </select>
      </label>
      {shared && <output>{(history?.stale || !connected ? t.lastSync : t.sharedHistory) + t.notPersonal}</output>}
      {!history && <p>{t.noHistory}</p>}
    </div>
  );
}
