import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { nudge, rotate, remove } from './actions.ts';
import { setTool } from './inspector.ts';

export function bindShortcuts(s: EditorState) {
  window.addEventListener('keydown', (e) => {
    if (
      e.target instanceof HTMLButtonElement ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLSelectElement ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    )
      return;
    if (e.key.startsWith('Arrow') && e.target === s.board) {
      e.preventDefault();
      if (e.repeat) return;
      const delta = e.shiftKey ? 1 : 10;
      nudge(
        s,
        e.key === 'ArrowLeft' ? -delta : e.key === 'ArrowRight' ? delta : 0,
        e.key === 'ArrowUp' ? -delta : e.key === 'ArrowDown' ? delta : 0,
      );
    } else if (e.key === 'Enter' && e.target === s.board && s.placement) {
      e.preventDefault();
      el('place-center').click();
    } else if (e.key === ' ') {
      e.preventDefault();
      s.send({ t: s.running ? 'pause' : 'play' });
    } else if (e.key.toLowerCase() === 'v' || e.key === 'Escape') setTool(s, 'select');
    else if (e.key.toLowerCase() === 'h') setTool(s, 'pan');
    else if (e.key.toLowerCase() === 'r') rotate(s, 1);
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      remove(s);
    }
  });
}
