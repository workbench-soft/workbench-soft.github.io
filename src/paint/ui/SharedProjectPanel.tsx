import { useState, type ReactNode } from 'react';
import { editorSaveMessage, editorStatusErrors, needsLeaveConfirmation } from '../collaboration/editor-status-model';
import type { EditorStatusPort, EditorStatusSnapshot } from '../collaboration/editor-status-types';

export function SharedProjectPanel({
  state,
  port,
  participants,
}: {
  state: EditorStatusSnapshot;
  port: EditorStatusPort;
  participants?: ReactNode;
}) {
  const [confirming, setConfirming] = useState(false);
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
    if (needsLeaveConfirmation(state)) setConfirming(true);
    else void run(port.leave);
  }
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
        <p>Shared drawing supports brushes, pencil, eraser, shapes and fill. Other editing tools are unavailable.</p>
      )}
      <p>Leaving returns to your previous local project. Export a copy to keep the shared artwork.</p>
      {failed && <p role="alert">The action could not finish. Complete the current edit and try again.</p>}
      {confirming && (
        <p role="alert" id="shared-leave-warning">
          A server save has not been confirmed. Export a project copy before leaving to avoid losing shared changes.
        </p>
      )}
      <div className="shared-project-actions">
        <button type="button" disabled={busy} onClick={() => void run(port.exportProject)}>
          Export project copy
        </button>
        {confirming ? (
          <>
            <button
              type="button"
              disabled={busy}
              aria-describedby="shared-leave-warning"
              onClick={() => void run(port.leave)}
            >
              Leave anyway
            </button>
            <button type="button" disabled={busy} onClick={() => setConfirming(false)}>
              Keep editing
            </button>
          </>
        ) : (
          <button type="button" disabled={busy} onClick={leave}>
            Leave shared project
          </button>
        )}
      </div>
    </section>
  );
}
