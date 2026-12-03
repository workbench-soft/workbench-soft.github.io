import { useSyncExternalStore } from 'react';
import type { RecoveryView } from './recent-projects-types';

export function RecentRecoverySettings({ view }: { view: RecoveryView }) {
  const state = useSyncExternalStore(view.subscribe, view.getSnapshot);
  return (
    <div className="recent-settings">
      <label className="check">
        <input
          id="recoveryEnabled"
          type="checkbox"
          data-paint-react=""
          checked={state.enabled}
          onChange={(event) => view.setEnabled(event.target.checked)}
        />{' '}
        Automatically save projects locally
      </label>
      <button id="resetOriginal" type="button" data-paint-react="" disabled={!state.canReset} onClick={view.reset}>
        Revert to original
      </button>
    </div>
  );
}
