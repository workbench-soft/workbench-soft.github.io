import { el } from './dom.ts';
import { EditorState } from './state.ts';
import { connect } from './connection.ts';
import { inspector } from './inspector.ts';
import { bindViewport } from './viewport.ts';
import { bindPointers } from './pointer-input.ts';
import { bindControls } from './controls.ts';
import { bindShortcuts } from './shortcuts.ts';
import { bindPreciseEdit } from './precise-edit.ts';
import { bindLinkPicker } from './link-picker.ts';
import { bindSound } from './sound-control.ts';
import { draw } from './render.ts';

export function start() {
  const board = el<HTMLCanvasElement>('board');
  const context = board.getContext('2d');
  if (!context) return;
  const url = new URL(location.href);
  let room = url.searchParams.get('room') ?? '';
  if (!/^[a-f0-9]{24}$/.test(room)) {
    room = Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('');
    url.searchParams.set('room', room);
    history.replaceState(null, '', url);
  }
  const state = new EditorState(board, context, room);
  state.requestFrame = () => {
    if (state.frameRequest === null) state.frameRequest = requestAnimationFrame((now) => draw(state, now));
  };
  bindViewport(state);
  bindPointers(state);
  bindControls(state);
  bindPreciseEdit(state);
  bindLinkPicker(state);
  bindSound(state);
  bindShortcuts(state);
  inspector(state);
  connect(state);
  state.invalidate();
}
