import type { EditorStatusPort, EditorStatusSnapshot } from '../collaboration/editor-status-types';
import { editorSaveMessage } from '../collaboration/editor-status-model';
import { useSharedRoomAction } from './use-shared-room-action';
import { SharedRoomActionError } from './SharedRoomFeedback';

export function SharedHistoricalProjectPanel({ state, port }: { state: EditorStatusSnapshot; port: EditorStatusPort }) {
  const action = useSharedRoomAction();
  return (
    <section className="shared-project-panel" aria-label="Shared project" aria-busy={action.busy}>
      <strong>{state.projectName}</strong>
      <p>Version {state.historicalEpoch} · View only</p>
      <p role="status" aria-live="polite" aria-atomic="true">
        {editorSaveMessage(state)}
      </p>
      <p>This historical copy is available for this viewing session only. Drawing and changes are disabled.</p>
      <p>Export this copy to keep it. After leaving, reopen the current artwork from Saved shared projects.</p>
      <SharedRoomActionError error={action.error} />
      <div className="shared-project-actions">
        <button type="button" disabled={action.busy} onClick={() => void action.run(async () => port.exportProject())}>
          Export project copy
        </button>
        <button type="button" disabled={action.busy} onClick={() => void action.run(async () => port.leave())}>
          Leave shared project
        </button>
      </div>
    </section>
  );
}
