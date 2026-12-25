import { useState, type ReactNode } from 'react';
import { editorSaveMessage, editorStatusErrors, needsLeaveConfirmation } from '../collaboration/editor-status-model';
import type { EditorStatusPort, EditorStatusSnapshot } from '../collaboration/editor-status-types';
import { useSharedConfirmation } from './use-shared-confirmation';
import { SharedRevokeButton } from './SharedRevokeButton';
import { SharedHistoricalProjectPanel } from './SharedHistoricalProjectPanel';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { uiText } from './ui-text';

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
  const { people } = uiText();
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
    <section className="shared-project-panel" aria-label={people.shared}>
      <strong>{state.projectName}</strong>
      <p>{state.role === 'viewer' ? people.viewOnly : state.role === 'owner' ? people.owner : people.editor}</p>
      <p role="status" aria-live="polite" aria-atomic="true">
        {translate(editorSaveMessage(state)).text}
      </p>
      <p>{state.localReady ? people.storageReady : people.storageUnknown}</p>
      {state.error && <p role="alert">{translate(editorStatusErrors[state.error]).text}</p>}
      {participants}
      {state.role === 'viewer' && <p>{people.viewerHelp}</p>}
      {state.role !== 'viewer' && <p>{people.editorHelp}</p>}
      <p>{people.leaveHelp}</p>
      {failed && <p role="alert">{people.actionFailed}</p>}
      {confirming && (
        <p role="alert" id="shared-leave-warning">
          {state.error === 'rejected-draft' ? people.leaveRejected : people.leaveUnsaved}
        </p>
      )}
      <div className="shared-project-actions">
        <Button variant="secondary" type="button" disabled={busy} onClick={() => void run(port.exportProject)}>
          {state.error === 'rejected-draft' ? people.exportServer : people.exportCopy}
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
              {people.leaveAnyway}
            </Button>
            <Button variant="secondary" type="button" ref={cancel} disabled={busy} onClick={() => change(false)}>
              {people.keepEditing}
            </Button>
          </>
        ) : (
          <Button variant="secondary" type="button" ref={trigger} disabled={busy} onClick={leave}>
            {people.leave}
          </Button>
        )}
      </div>
      {state.error === 'rejected-copy' && port.discardRejected && (
        <SharedRevokeButton
          label={people.discard}
          confirm={people.discardConfirm}
          warning={people.discardHelp}
          disabled={busy}
          run={() => run(port.discardRejected!)}
        />
      )}
    </section>
  );
}
