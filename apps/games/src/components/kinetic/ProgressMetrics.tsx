import type { CreditSyncStatus } from '../../kinetic/campaign-credit-sync.ts';
import { countText } from './count-text.ts';
import { progressPanelCopy } from './progress-panel-copy.ts';

type CampaignProps = {
  completed: number | null;
  shared?: number;
  verified?: number;
  status?: CreditSyncStatus;
  onRefresh?: () => void;
};

export function CampaignProgress({ completed, shared, verified, status, onRefresh }: CampaignProps) {
  const t = progressPanelCopy();
  return (
    <>
      <output id="campaign-progress" lang={t.lang}>
        {completed === null ? t.inRoom : countText(t.lang, completed, t.onDevice)}
        {verified !== undefined && <span> · {countText(t.lang, verified, t.verified)}</span>}
        {shared !== undefined && <span> · {countText(t.lang, shared, t.sharedRoom)}</span>}
        {status === 'syncing' && <span> · {t.syncing}</span>}
        {status === 'retrying' && <span> · {t.retrying}</span>}
        {status === 'unavailable' && <span> · {t.unavailable}</span>}
      </output>
      {onRefresh && (
        <button type="button" disabled={status === 'syncing'} onClick={onRefresh}>
          {t.refresh}
        </button>
      )}
    </>
  );
}

export function PartBudget({ used, budget }: { used: number; budget: number }) {
  const t = progressPanelCopy();
  return (
    <div class="field" lang={t.lang}>
      {t.parts}{' '}
      <output id="count" aria-live="off">
        {used + ' / ' + budget}
      </output>
    </div>
  );
}
