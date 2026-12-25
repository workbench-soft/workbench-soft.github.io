import type { SharedRecovery, SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedRevokeButton } from './SharedRevokeButton';
import { Button } from '@workbench-soft/web-ui/button';
import { uiText } from './ui-text';

const reasons = { resize: 'draftResize', checkpoint: 'draftCheckpoint', restore: 'draftRestore' } as const;

export function SharedRecoveryDraft({
  item,
  port,
  busy,
  open,
  discard,
}: {
  item: SharedRecovery;
  port: SharedRoomControlsPort;
  busy: boolean;
  open: (id: string, mode: boolean | 'current' | 'candidate' | 'retry') => Promise<void>;
  discard: (id: string, requestId?: string) => Promise<void>;
}) {
  const draft = item.generationDraft;
  if (!draft) return null;
  const { versions } = uiText();
  return (
    <>
      <p className="guide">
        {versions[reasons[draft.reason]]}{' '}
        {draft.acknowledged
          ? versions.acknowledged
          : draft.rejected
            ? versions.rejected
            : draft.discardable === false
              ? versions.unconfirmed
              : !draft.retryable && versions.blocked}
      </p>
      <div className="shared-project-actions">
        {port.recoverGenerationDraft && (
          <Button variant="secondary" type="button" disabled={busy} onClick={() => void open(item.id, 'candidate')}>
            {versions.openDraft}
          </Button>
        )}
        {port.retryGeneration && draft.retryable && (
          <SharedRevokeButton
            label={versions.retry}
            confirm={versions.retryConfirm}
            warning={versions.retryHelp}
            disabled={busy}
            run={() => open(item.id, 'retry')}
          />
        )}
        {port.discardGenerationDraft && draft.discardable !== false && (
          <SharedRevokeButton
            label={versions.discard}
            confirm={versions.discardConfirm}
            warning={draft.rejected ? versions.discardRejected : versions.discardHelp}
            disabled={busy}
            run={() => discard(item.id, draft.requestId)}
          />
        )}
      </div>
    </>
  );
}
