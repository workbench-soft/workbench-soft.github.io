import { useSyncExternalStore } from 'react';
import type { RecoveryView } from './recent-projects-types';
import { Button } from '@workbench-soft/web-ui/button';

export function RecentRecoverySettings({ view, busy = false }: { view: RecoveryView; busy?: boolean }) {
  const state = useSyncExternalStore(view.subscribe, view.getSnapshot);
  return (
    <>
      <p className="guide" id="recoveryGuide">
        Local recovery stays in this browser. Pausing keeps existing projects; save a project file to keep new edits.
      </p>
      <div className="recent-settings">
        <label className="check">
          <input
            id="recoveryEnabled"
            aria-describedby="recoveryGuide"
            type="checkbox"
            data-paint-react=""
            checked={state.enabled}
            disabled={busy}
            onChange={(event) => view.setEnabled(event.target.checked)}
          />{' '}
          Automatically save projects locally
        </label>
        <Button
          variant="secondary"
          id="resetOriginal"
          type="button"
          data-paint-react=""
          disabled={busy || !state.canReset}
          onClick={view.reset}
        >
          Revert to original
        </Button>
      </div>
    </>
  );
}
