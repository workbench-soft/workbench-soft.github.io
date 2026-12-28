import { beginHandoff } from './room-handoff.ts';
import { bindContextTools } from './context-tool-ui.ts';
import { bindEditorDismissal } from './editor-dismissal.ts';
import { el } from './dom.ts';
import { EditorState } from './state.ts';
import { connect } from './connection.ts';
import { bindReconnectLifecycle } from './connection-retry.ts';
import { inspector } from './inspector.ts';
import { bindViewport } from './viewport.ts';
import { bindPointers } from './pointer-input.ts';
import { bindGridSnap } from './grid-snap-ui.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { bindShortcuts } from './shortcuts.ts';
import { bindSound } from './sound-control.ts';
import { draw } from './render.ts';
import { replayIsOpen } from './replay-presence.ts';
import { updateAutosave } from './autosave-ui.ts';
import { updateRecentProjects } from './recent-project-ui.ts';
import { newRoomId, readLastRoom, roomFor } from './room-resume.ts';
import { draftId, lastDraft, resumeLocalRoute } from './local-route.ts';
import { openLocalEditor } from './local-editor-loader.ts';
import { setupOffline } from './offline-client.ts';
import { bindTutorial } from './tutorial-bootstrap.ts';
import { consumeTutorialWelcome } from './tutorial-replay.ts';
import { bindStarterHint } from './starter-hint.ts';
import { bindMissionDataRefresh } from './mission-data-gate.ts';
import { bindMainMenu } from './menu-return.ts';
import { installClientTelemetry } from './client-telemetry.ts';

export function start() {
  const board = el<HTMLCanvasElement>('board');
  const context = board.getContext('2d');
  if (!context) return;
  const firstVisit =
    !['room', 'draft', 'new'].some((key) => new URL(location.href).searchParams.has(key)) &&
    (consumeTutorialWelcome() || (!readLastRoom() && !lastDraft()));
  const url = resumeLocalRoute(new URL(location.href));
  const resuming = url.searchParams.get('resume') === '1' && url.searchParams.has('room');
  url.searchParams.delete('resume');
  const local = url.searchParams.has('draft');
  const id = draftId(url);
  const room = local ? 'local-' + (id ?? 'invalid') : roomFor(url, readLastRoom(), newRoomId);
  if (!local) {
    url.searchParams.set('room', room);
    url.searchParams.delete('new');
    history.replaceState(null, '', url);
  } else if (url.href !== location.href) history.replaceState(null, '', url);
  const state = new EditorState(board, context, room);
  if (!local && resuming) beginHandoff(state);
  // The replay studio covers the board and draw() skips it then, so room events
  // such as presence heartbeats wait; closing the replay invalidates once more.
  state.requestFrame = () => {
    if (state.frameRequest === null && !replayIsOpen(state))
      state.frameRequest = requestAnimationFrame((now) => draw(state, now));
  };
  installClientTelemetry();
  showSaveStatus(state, 'loading');
  bindViewport(state);
  bindGridSnap(state);
  bindSound(state);
  bindPointers(state, bindShortcuts(state));
  bindEditorDismissal(state);
  bindContextTools(state);
  bindStarterHint(state);
  inspector(state);
  bindMissionDataRefresh(state);
  bindTutorial(state, firstVisit);
  bindMainMenu(state);
  void setupOffline();
  if (local) void openLocalEditor(state, id);
  else {
    updateRecentProjects(state, false);
    updateAutosave(state);
    bindReconnectLifecycle(state, () => connect(state));
    void connect(state);
  }
  state.invalidate();
}
