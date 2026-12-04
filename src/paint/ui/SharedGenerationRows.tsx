import type { SharedGeneration } from '../collaboration/shared-generation-types';
import type { SharedRoomControlsPort, SharedRoomState } from '../collaboration/shared-room-types';
import { sharedExpiry } from '../collaboration/shared-room-input';
import { SharedRevokeButton } from './SharedRevokeButton';

const reasons = { resize: 'Before resize', checkpoint: 'Before checkpoint', restore: 'Before restore' };
type Props = {
  items: readonly SharedGeneration[];
  port: SharedRoomControlsPort;
  state: SharedRoomState;
  busy: boolean;
  act: (operation: () => Promise<void>, close: boolean) => Promise<void>;
};
export function SharedGenerationRows({ items, port, state, busy, act }: Props) {
  const editable = state.role === 'owner' || state.role === 'editor';
  return (
    <ul className="shared-room-list">
      {items.map((item) => (
        <li key={item.epoch}>
          <h3>
            Version {item.epoch}: {reasons[item.reason]}
          </h3>
          <p>
            {item.width} × {item.height} pixels; {item.layers} {item.layers === 1 ? 'layer' : 'layers'}.
          </p>
          <p className="guide">Server recovery copy expires {sharedExpiry(item.expiresAt)}.</p>
          <div className="shared-project-actions">
            {port.recoverGeneration && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void act(() => port.recoverGeneration!(item.epoch), true)}
              >
                Open previous version for export
              </button>
            )}
            {editable && port.restoreGeneration && (
              <SharedRevokeButton
                label="Restore this version"
                confirm="Replace shared artwork"
                warning="Restoring replaces the current shared artwork and clears shared undo history. Other participants must reopen the new version. Export any pending changes first."
                disabled={busy || !state.canReplaceGeneration}
                run={() => act(() => port.restoreGeneration!(item.epoch), true)}
              />
            )}
            {state.role === 'owner' && port.retireGeneration && (
              <SharedRevokeButton
                label="Delete server recovery copy"
                confirm="Permanently delete this server copy"
                warning="This permanently deletes this previous version from the service. Export it first. Current artwork and local recovery copies remain available."
                disabled={busy}
                run={() => act(() => port.retireGeneration!(item.epoch), false)}
              />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
