import type { SharedGeneration, SharedGenerations } from '../collaboration/shared-generation-types';
import type { SharedRoomControlsPort, SharedRoomState } from '../collaboration/shared-room-types';
import { sharedExpiry } from '../collaboration/shared-room-input';
import { SharedRevokeButton } from './SharedRevokeButton';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

const reasons = { resize: 'beforeResize', checkpoint: 'beforeCheckpoint', restore: 'beforeRestore' } as const;
type Props = {
  items: readonly SharedGeneration[];
  version?: Pick<SharedGenerations, 'epoch' | 'revision'>;
  port: SharedRoomControlsPort;
  state: SharedRoomState;
  busy: boolean;
  act: (operation: () => Promise<void>, close: boolean) => Promise<void>;
};
export function SharedGenerationRows({ items, version, port, state, busy, act }: Props) {
  const { versions } = uiText();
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
            <h3>{fill(versions[reasons[item.reason]], item.epoch)}</h3>
            <p>{fill(versions.size, item.width, item.height, item.layers)}</p>
            <p className="guide">{fill(versions.expires, translate(sharedExpiry(item.expiresAt)).text)}</p>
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
                  {versions.open}
                </Button>
              )}
              {editable && port.restoreGeneration && (
                <SharedRevokeButton
                  label={versions.restore}
                  confirm={versions.restoreConfirm}
                  warning={versions.restoreHelp}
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
                  label={versions.delete}
                  confirm={versions.deleteConfirm}
                  warning={versions.deleteHelp}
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
