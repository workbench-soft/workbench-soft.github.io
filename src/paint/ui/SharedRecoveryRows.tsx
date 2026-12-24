import type { SharedRecovery, SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedRevokeButton } from './SharedRevokeButton';
import { SharedRecoveryDraft } from './SharedRecoveryDraft';
import { Button } from '@workbench-soft/web-ui/button';

const reasons = {
  access: 'Access changed. Open a cached copy to preserve your artwork before joining another session.',
  commit: 'Some changes were rejected by the service. Open a cached copy to preserve them.',
  network: 'The service was unreachable. You can reconnect or open the cached artwork.',
  storage: 'Local storage reported a problem. Export a copy of the available artwork.',
  generation:
    'The shared project moved to a newer version after a resize or restore. This saved copy and its pending changes are kept separately for export.',
};
type Props = {
  items: readonly SharedRecovery[];
  port: SharedRoomControlsPort;
  busy: boolean;
  open: (id: string, cached: boolean | 'current' | 'candidate' | 'retry') => Promise<void>;
  forget: (id: string) => Promise<void>;
  discard?: (id: string, requestId?: string) => Promise<void>;
};

export function SharedRecoveryRows({ items, port, busy, open, forget, discard }: Props) {
  return (
    <ul className="shared-room-list">
      {items.map((item) => (
        <li key={item.id}>
          <h3>{item.projectName}</h3>
          <p>
            {item.pendingOperations} local {item.pendingOperations === 1 ? 'change' : 'changes'} awaiting server
            confirmation.
          </p>
          {item.reason && <p className="guide">{reasons[item.reason]}</p>}
          {item.reason === 'generation' && item.epoch && item.latestEpoch && (
            <p>
              Saved version {item.epoch}; current version {item.latestEpoch}.
            </p>
          )}
          {item.generationDraft && discard && (
            <SharedRecoveryDraft
              key={item.generationDraft.requestId}
              item={item}
              port={port}
              busy={busy}
              open={open}
              discard={discard}
            />
          )}
          <div className="shared-project-actions">
            {port.recover && item.canRecover !== false && (
              <Button variant="secondary" type="button" disabled={busy} onClick={() => void open(item.id, true)}>
                {item.generationDraft ? 'Open original copy for export' : 'Open cached copy for export'}
              </Button>
            )}
            {port.resume &&
              !item.generationDraft &&
              !['access', 'commit', 'storage', 'generation'].includes(item.reason ?? '') && (
                <Button variant="secondary" type="button" disabled={busy} onClick={() => void open(item.id, false)}>
                  {item.pendingOperations > 0 ? 'Reconnect and retry changes' : 'Reconnect to project'}
                </Button>
              )}
            {port.openCurrent && item.reason === 'generation' && (
              <SharedRevokeButton
                label="Open current shared project"
                confirm="Open current version"
                warning="This opens the latest server artwork in a separate local session. This saved copy, pending changes and any replacement draft stay available for export. Those changes will not be sent."
                disabled={busy}
                run={() => open(item.id, 'current')}
              />
            )}
            {port.forget && (
              <SharedRevokeButton
                label="Forget local shared project"
                confirm="Delete local copy and pending changes"
                warning="This deletes the saved local copy, pending changes and any replacement draft from this device. Export copies first. The server project is unaffected."
                disabled={busy}
                run={() => forget(item.id)}
              />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
