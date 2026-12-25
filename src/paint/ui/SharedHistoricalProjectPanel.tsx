import type { EditorStatusPort, EditorStatusSnapshot } from '../collaboration/editor-status-types';
import { editorSaveMessage } from '../collaboration/editor-status-model';
import { useSharedRoomAction } from './use-shared-room-action';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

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
  const { people, versions } = uiText();
  return (
    <section className="shared-project-panel" aria-label={people.shared} aria-busy={action.busy}>
      <strong>{state.projectName}</strong>
      <p>{state.replacementDraft ? versions.draftView : fill(versions.versionView, state.historicalEpoch ?? '')}</p>
      <p role="status" aria-live="polite" aria-atomic="true">
        {translate(editorSaveMessage(state)).text}
      </p>
      <p>{state.replacementDraft ? versions.draftHelp : versions.versionHelp}</p>
      <p>{state.replacementDraft ? versions.draftKeep : versions.versionKeep}</p>
      <SharedRoomActionError error={action.error} />
      <div className="shared-project-actions">
        <Button
          variant="secondary"
          type="button"
          disabled={action.busy}
          onClick={() => void action.run(async () => port.exportProject())}
        >
          {people.exportCopy}
        </Button>
        <Button
          variant="secondary"
          type="button"
          disabled={action.busy}
          onClick={(event) => void leave(event.currentTarget)}
        >
          {people.leave}
        </Button>
      </div>
    </section>
  );
}
