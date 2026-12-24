import type { SharedRecovery, SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedRevokeButton } from './SharedRevokeButton';
import { Button } from '@workbench-soft/web-ui/button';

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
  return (
    <>
      <p className="guide">
        A completed {draft.reason} replacement is saved separately from the original artwork.
        {draft.acknowledged
          ? ' The service acknowledged this replacement. Reconnect to finish opening the new version.'
          : draft.rejected
            ? ' The service confirmed this request was not accepted. Export it before discarding. You can reconnect to the current project after discarding.'
            : draft.discardable === false
              ? ' The service outcome is unconfirmed. Export the draft or reconcile the exact request before removing it.'
              : !draft.retryable && ' This draft cannot be submitted. Export it before discarding it.'}
      </p>
      <div className="shared-project-actions">
        {port.recoverGenerationDraft && (
          <Button variant="secondary" type="button" disabled={busy} onClick={() => void open(item.id, 'candidate')}>
            Open replacement draft for export
          </Button>
        )}
        {port.retryGeneration && draft.retryable && (
          <SharedRevokeButton
            label="Retry saved replacement"
            confirm="Submit saved replacement"
            warning="This retries the exact saved replacement. If it was already accepted, the service returns that result. Otherwise it replaces shared artwork and resets shared undo history only if the original version is still current."
            disabled={busy}
            run={() => open(item.id, 'retry')}
          />
        )}
        {port.discardGenerationDraft && draft.discardable !== false && (
          <SharedRevokeButton
            label="Discard replacement draft"
            confirm="Delete only this replacement draft"
            warning={
              draft.rejected
                ? 'Delete only the rejected replacement request. Export both copies first if needed. Your cached server artwork stays available; reconnect to open the current artwork.'
                : 'This deletes the saved replacement draft from this device. Export it first. The original saved artwork and its pending changes are kept.'
            }
            disabled={busy}
            run={() => discard(item.id, draft.requestId)}
          />
        )}
      </div>
    </>
  );
}
