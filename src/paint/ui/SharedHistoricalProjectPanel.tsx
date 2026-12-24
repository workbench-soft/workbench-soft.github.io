import type { EditorStatusPort, EditorStatusSnapshot } from '../collaboration/editor-status-types';
import { editorSaveMessage } from '../collaboration/editor-status-model';
import { useSharedRoomAction } from './use-shared-room-action';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';

export function SharedHistoricalProjectPanel({ state, port }: { state: EditorStatusSnapshot; port: EditorStatusPort }) {
  const action = useSharedRoomAction();
  function leave(button: HTMLButtonElement) {
    const document = button.ownerDocument;
    return action.run(async () => {
      await port.leave();
      document.defaultView?.requestAnimationFrame(() => {
        if (button.isConnected || (document.activeElement && document.activeElement !== document.body)) return;
        (
          document.querySelector<HTMLElement>('[data-shared-recovery-trigger]') ??
          document.querySelector<HTMLElement>('#stage')
        )?.focus();
      });
    });
  }
  return (
    <section className="shared-project-panel" aria-label="Shared project" aria-busy={action.busy}>
      <strong>{state.projectName}</strong>
      <p>
        {state.replacementDraft
          ? 'Saved replacement draft · View only'
          : `Version ${state.historicalEpoch} · View only`}
      </p>
      <p role="status" aria-live="polite" aria-atomic="true">
        {editorSaveMessage(state)}
      </p>
      <p>
        {state.replacementDraft
          ? 'This is the saved local replacement candidate, not the current server artwork. Drawing and changes are disabled.'
          : 'This historical copy is available for this viewing session only. Drawing and changes are disabled.'}
      </p>
      <p>
        {state.replacementDraft
          ? 'Export this copy to keep it. After leaving, use Saved shared projects to reconcile the exact saved request.'
          : 'Export this copy to keep it. After leaving, reopen the current artwork from Saved shared projects.'}
      </p>
      <SharedRoomActionError error={action.error} />
      <div className="shared-project-actions">
        <Button
          variant="secondary"
          type="button"
          disabled={action.busy}
          onClick={() => void action.run(async () => port.exportProject())}
        >
          Export project copy
        </Button>
        <Button
          variant="secondary"
          type="button"
          disabled={action.busy}
          onClick={(event) => void leave(event.currentTarget)}
        >
          Leave shared project
        </Button>
      </div>
    </section>
  );
}
