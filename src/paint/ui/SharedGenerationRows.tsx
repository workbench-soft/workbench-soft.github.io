import type { SharedGeneration, SharedGenerations } from '../collaboration/shared-generation-types';
import type { SharedRoomControlsPort, SharedRoomState } from '../collaboration/shared-room-types';
import { sharedExpiry } from '../collaboration/shared-room-input';
import { SharedRevokeButton } from './SharedRevokeButton';
import { Button } from '@workbench-soft/web-ui/button';

const reasons = { resize: 'Before resize', checkpoint: 'Before checkpoint', restore: 'Before restore' };
type Props = {
  items: readonly SharedGeneration[];
  version?: Pick<SharedGenerations, 'epoch' | 'revision'>;
  port: SharedRoomControlsPort;
  state: SharedRoomState;
  busy: boolean;
  act: (operation: () => Promise<void>, close: boolean) => Promise<void>;
};
export function SharedGenerationRows({ items, version, port, state, busy, act }: Props) {
  const editable = state.role === 'owner' || state.role === 'editor';
  const v3 = state.documentVersion === 3;
  return (
    <ul className="shared-room-list">
      {items.map((item) => {
        const selection =
          v3 && version
            ? {
                epoch: item.epoch,
                revision: item.revision,
                currentEpoch: version.epoch,
                currentRevision: version.revision,
              }
            : undefined;
        const disabled = busy || !state.canReplaceGeneration || (v3 && !selection);
        const key = v3 ? [item.epoch, item.revision, version?.epoch, version?.revision].join(':') : item.epoch;
        return (
          <li key={key}>
            <h3>
              Version {item.epoch}: {reasons[item.reason]}
            </h3>
            <p>
              {item.width} × {item.height} pixels; {item.layers} {item.layers === 1 ? 'layer' : 'layers'}.
            </p>
            <p className="guide">Server recovery copy expires {sharedExpiry(item.expiresAt)}.</p>
            <div className="shared-project-actions">
              {port.recoverGeneration && (
                <Button
                  variant="secondary"
                  type="button"
                  disabled={busy || (v3 && (!selection || !state.canOpenGeneration))}
                  onClick={() =>
                    void act(
                      () =>
                        selection
                          ? port.recoverGeneration!(item.epoch, selection)
                          : port.recoverGeneration!(item.epoch),
                      true,
                    )
                  }
                >
                  Open previous version for export
                </Button>
              )}
              {editable && port.restoreGeneration && (
                <SharedRevokeButton
                  label="Restore this version"
                  confirm="Replace shared artwork"
                  warning="Restoring replaces the current shared artwork and clears shared undo history. Other participants must reopen the new version. Export any pending changes first."
                  disabled={disabled}
                  run={() =>
                    act(
                      () =>
                        selection
                          ? port.restoreGeneration!(item.epoch, selection)
                          : port.restoreGeneration!(item.epoch),
                      true,
                    )
                  }
                />
              )}
              {state.role === 'owner' && port.retireGeneration && (
                <SharedRevokeButton
                  label="Delete server recovery copy"
                  confirm="Permanently delete this server copy"
                  warning="This permanently deletes this previous version from the service. Export it first. Current artwork and local recovery copies remain available."
                  disabled={busy || (v3 && disabled)}
                  run={() =>
                    act(
                      () =>
                        selection ? port.retireGeneration!(item.epoch, selection) : port.retireGeneration!(item.epoch),
                      false,
                    )
                  }
                />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
