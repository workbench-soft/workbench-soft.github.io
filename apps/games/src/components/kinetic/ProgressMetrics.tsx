import type { CreditSyncStatus } from '../../kinetic/campaign-credit-sync.ts';

type CampaignProps = {
  completed: number | null;
  shared?: number;
  verified?: number;
  status?: CreditSyncStatus;
  onRefresh?: () => void;
};

export function CampaignProgress({ completed, shared, verified, status, onRefresh }: CampaignProps) {
  return (
    <>
      <output id="campaign-progress">
        {completed === null
          ? 'Current mission progress is stored in your room.'
          : completed + ' missions completed on this device'}
        {verified !== undefined && <span> · {verified} personal completions verified in this room</span>}
        {shared !== undefined && <span> · {shared} missions completed in this room</span>}
        {status === 'syncing' && <span> · Synchronizing personal progress…</span>}
        {status === 'retrying' && <span> · Personal progress sync delayed; retrying automatically.</span>}
        {status === 'unavailable' && <span> · Personal progress sync unavailable. Room progress is retained.</span>}
      </output>
      {onRefresh && (
        <button type="button" disabled={status === 'syncing'} onClick={onRefresh}>
          Refresh personal progress
        </button>
      )}
    </>
  );
}

export function PartBudget({ used, budget }: { used: number; budget: number }) {
  return (
    <div class="field">
      Parts <output id="count">{used + ' / ' + budget}</output>
    </div>
  );
}
