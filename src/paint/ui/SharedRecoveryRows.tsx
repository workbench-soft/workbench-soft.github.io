import type { SharedRecovery, SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { pendingMessage } from './pending-message';
import { SharedRevokeButton } from './SharedRevokeButton';
import { SharedRecoveryDraft } from './SharedRecoveryDraft';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

type Props = {
  items: readonly SharedRecovery[];
  port: SharedRoomControlsPort;
  busy: boolean;
  open: (id: string, cached: boolean | 'current' | 'candidate' | 'retry') => Promise<void>;
  forget: (id: string) => Promise<void>;
  discard?: (id: string, requestId?: string) => Promise<void>;
};

export function SharedRecoveryRows({ items, port, busy, open, forget, discard }: Props) {
  const { versions } = uiText();
  return (
    <ul className="shared-room-list">
      {items.map((item) => (
        <li key={item.id}>
          <h3>{item.projectName}</h3>
          <p>{translate(pendingMessage(item.pendingOperations)).text}</p>
          {item.reason && <p className="guide">{versions[item.reason]}</p>}
          {item.reason === 'generation' && item.epoch && item.latestEpoch && (
            <p>{fill(versions.savedVersion, item.epoch, item.latestEpoch)}</p>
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
                {item.generationDraft ? versions.openOriginal : versions.openCached}
              </Button>
            )}
            {port.resume &&
              !item.generationDraft &&
              !['access', 'commit', 'storage', 'generation'].includes(item.reason ?? '') && (
                <Button variant="secondary" type="button" disabled={busy} onClick={() => void open(item.id, false)}>
                  {item.pendingOperations > 0 ? versions.retryChanges : versions.reconnect}
                </Button>
              )}
            {port.openCurrent && item.reason === 'generation' && (
              <SharedRevokeButton
                label={versions.openCurrent}
                confirm={versions.openCurrentConfirm}
                warning={versions.openCurrentHelp}
                disabled={busy}
                run={() => open(item.id, 'current')}
              />
            )}
            {port.forget && (
              <SharedRevokeButton
                label={versions.forget}
                confirm={versions.forgetConfirm}
                warning={versions.forgetHelp}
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
