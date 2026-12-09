// The Remove ads and Restore purchase buttons under the lobby, in the Android and iOS apps.
import { useState } from 'preact/hooks';
import { t } from './i18n.ts';
import { isNative } from './platform.ts';
import { adsRemoved, buyRemoveAds, restoreNow } from './purchase.ts';
import { purchaseText } from './purchase-text.ts';
import { room } from './store.ts';

type Status = 'restoring' | 'restored' | 'none' | 'failed' | null;

export function RemoveAdsChip() {
  const [status, setStatus] = useState<Status>(null);
  if (!isNative() || room.value?.settings.kids) return null;
  if (adsRemoved.value && status !== 'restored') return null;

  const restore = async () => {
    setStatus('restoring');
    setStatus(await restoreNow());
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
      {!adsRemoved.value && (
        <button type="button" class="btn btn-ghost remove-ads" onClick={() => void buyRemoveAds()}>
          {t('removeAds')}
        </button>
      )}
      {!adsRemoved.value && (
        <button
          type="button"
          class="btn btn-ghost remove-ads"
          disabled={status === 'restoring'}
          onClick={() => void restore()}
        >
          {purchaseText('restore')}
        </button>
      )}
      {status && <output class="muted">{purchaseText(status)}</output>}
    </div>
  );
}
