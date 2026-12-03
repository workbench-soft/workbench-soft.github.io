import { draftId } from './local-route.ts';
import { startLocalEditor } from './local-editor.ts';
import { el } from './dom.ts';
import { EditorState } from './state.ts';
import { connect } from './connection.ts';
import { inspector } from './inspector.ts';
import { bindViewport } from './viewport.ts';
import { bindPointers } from './pointer-input.ts';
import { bindGridSnap } from './grid-snap-ui.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { bindShortcuts } from './shortcuts.ts';
import { bindSound } from './sound-control.ts';
import { draw } from './render.ts';
import { updateAutosave } from './autosave-ui.ts';
import { updateRecentProjects } from './recent-project-ui.ts';
import { newRoomId, readLastRoom, roomFor } from './room-resume.ts';

export function start() {
  const board = el<HTMLCanvasElement>('board');
  const context = board.getContext('2d');
  if (!context) return;
  const url = new URL(location.href);
  const local = url.searchParams.has('draft');
  const id = draftId(url);
  const room = local ? 'local-' + (id ?? 'invalid') : roomFor(url, readLastRoom(), newRoomId);
  if (!local) {
    url.searchParams.set('room', room);
    url.searchParams.delete('new');
    history.replaceState(null, '', url);
  }
  const state = new EditorState(board, context, room);
  state.requestFrame = () => {
    if (state.frameRequest === null) state.frameRequest = requestAnimationFrame((now) => draw(state, now));
  };
  showSaveStatus(state, 'loading');
  bindViewport(state);
  bindPointers(state);
  bindGridSnap(state);
  bindSound(state);
  bindShortcuts(state);
  inspector(state);
  if (local) void startLocalEditor(state, id);
  else {
    updateRecentProjects(state, false);
    updateAutosave(state);
    void connect(state);
  }
  state.invalidate();
}
