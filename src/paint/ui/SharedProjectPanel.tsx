import { useState, type ReactNode } from 'react';
import { editorSaveMessage, editorStatusErrors, needsLeaveConfirmation } from '../collaboration/editor-status-model';
import type { EditorStatusPort, EditorStatusSnapshot } from '../collaboration/editor-status-types';
import { useSharedConfirmation } from './use-shared-confirmation';
import { SharedRevokeButton } from './SharedRevokeButton';
import { SharedHistoricalProjectPanel } from './SharedHistoricalProjectPanel';
import { Button } from '@workbench-soft/web-ui/button';

export function SharedProjectPanel({
  state,
  port,
  participants,
}: {
  state: EditorStatusSnapshot;
  port: EditorStatusPort;
  participants?: ReactNode;
}) {
  const { confirming, trigger, cancel, change } = useSharedConfirmation();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function run(action: () => unknown) {
    setBusy(true);
    setFailed(false);
    try {
      await action();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  function leave() {
    if (needsLeaveConfirmation(state)) change(true);
    else void run(port.leave);
  }
  if (state.historicalEpoch !== undefined || state.replacementDraft)
    return <SharedHistoricalProjectPanel state={state} port={port} />;
  return (
    <section className="shared-project-panel" aria-label="Shared project">
      <strong>{state.projectName}</strong>
      <p>{state.role === 'viewer' ? 'View only' : state.role === 'owner' ? 'Owner' : 'Editor'}</p>
      <p role="status" aria-live="polite" aria-atomic="true">
        {editorSaveMessage(state)}
      </p>
      <p>
        {state.localReady ? 'Local shared-project storage is ready.' : 'Local shared-project storage is not confirmed.'}
      </p>
      {state.error && <p role="alert">{editorStatusErrors[state.error]}</p>}
      {participants}
      {state.role === 'viewer' && <p>You can view and export this project. Drawing and changes are disabled.</p>}
      {state.role !== 'viewer' && (
        <p>Completed artwork changes are shared. If a tool is unavailable for this project, Paint explains why.</p>
      )}
      <p>Leaving returns to your previous local project. Export a copy to keep the shared artwork.</p>
      {failed && <p role="alert">The action could not finish. Complete the current edit and try again.</p>}
      {confirming && (
        <p role="alert" id="shared-leave-warning">
          {state.error === 'rejected-draft'
            ? 'Your rejected change stays in Saved shared projects when you leave. Open that cached copy to export it.'
            : 'A server save has not been confirmed. Export a project copy before leaving to avoid losing shared changes.'}
        </p>
      )}
      <div className="shared-project-actions">
        <Button variant="secondary" type="button" disabled={busy} onClick={() => void run(port.exportProject)}>
          {state.error === 'rejected-draft' ? 'Export current server version' : 'Export project copy'}
        </Button>
        {confirming ? (
          <>
            <Button
              variant="secondary"
              type="button"
              disabled={busy}
              aria-describedby="shared-leave-warning"
              onClick={() => void run(port.leave)}
            >
              Leave anyway
            </Button>
            <Button variant="secondary" type="button" ref={cancel} disabled={busy} onClick={() => change(false)}>
              Keep editing
            </Button>
          </>
        ) : (
          <Button variant="secondary" type="button" ref={trigger} disabled={busy} onClick={leave}>
            Leave shared project
          </Button>
        )}
      </div>
      {state.error === 'rejected-copy' && port.discardRejected && (
        <SharedRevokeButton
          label="Discard rejected change"
          confirm="Delete rejected change only"
          warning="Export this recovery copy first. This removes only the rejected local edit. The current server project, saved history and membership stay intact. Reconnect afterward."
          disabled={busy}
          run={() => run(port.discardRejected!)}
        />
      )}
    </section>
  );
}
