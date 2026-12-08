import { h, render } from 'preact';
import { ReplayStudio } from '../components/kinetic/ReplayStudio.tsx';
import type { EditorState } from './state.ts';
import { setReplayOpen } from './replay-presence.ts';
import { inspectionState } from './inspection-state.ts';
import { restoreReplayFocus } from './replay-return-focus.ts';
import { closeCompactPanels } from './panel-ui.ts';

const open = new WeakMap<EditorState, HTMLElement>();
export function openReplayStudio(state: EditorState, capture = false, launcherId?: string) {
  if (open.has(state)) {
    document.getElementById('replay-title')?.focus();
    return;
  }
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const root = document.createElement('div');
  document.body.append(root);
  open.set(state, root);
  setReplayOpen(state, true);
  inspectionState(state).notify?.();
  const quiet = () => state.sound.setForeground(false);
  quiet();
  document.addEventListener('visibilitychange', quiet);
  const close = () => {
    root.querySelector('dialog')?.close();
    render(null, root);
    root.remove();
    open.delete(state);
    setReplayOpen(state, false);
    inspectionState(state).notify?.();
    state.invalidate();
    document.removeEventListener('visibilitychange', quiet);
    state.sound.setForeground(document.visibilityState !== 'hidden');
    restoreReplayFocus(
      previous,
      () => {
        closeCompactPanels(true);
        state.board.focus({ preventScroll: true });
      },
      launcherId,
    );
  };
  render(h(ReplayStudio, { state, capture, onClose: close }), root);
}
