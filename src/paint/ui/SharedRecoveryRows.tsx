import type { SharedRecovery, SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedRevokeButton } from './SharedRevokeButton';

const reasons = {
  access: 'Access changed. Open a cached copy to preserve your artwork before joining another session.',
  commit: 'Some changes were rejected by the service. Open a cached copy to preserve them.',
  network: 'The service was unreachable. You can reconnect or open the cached artwork.',
  storage: 'Local storage reported a problem. Export a copy of the available artwork.',
};
type Props = {
  items: readonly SharedRecovery[];
  port: SharedRoomControlsPort;
  busy: boolean;
  open: (id: string, cached: boolean) => Promise<void>;
  forget: (id: string) => Promise<void>;
};

export function SharedRecoveryRows({ items, port, busy, open, forget }: Props) {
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
          <div className="shared-project-actions">
            {port.recover && (
              <button type="button" disabled={busy} onClick={() => void open(item.id, true)}>
                Open cached copy for export
              </button>
            )}
            {port.resume && item.reason !== 'access' && item.reason !== 'commit' && item.reason !== 'storage' && (
              <button type="button" disabled={busy} onClick={() => void open(item.id, false)}>
                {item.pendingOperations > 0 ? 'Reconnect and retry changes' : 'Reconnect to project'}
              </button>
            )}
            {port.forget && (
              <SharedRevokeButton
                label="Forget local shared project"
                confirm="Delete local copy and pending changes"
                warning="This deletes the saved local copy and its pending changes from this device. Export a copy first. The server project is unaffected."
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
