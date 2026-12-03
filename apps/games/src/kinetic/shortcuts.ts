import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { nudge, rotate, remove } from './actions.ts';
import { setTool } from './inspector.ts';
import { simulationAction } from './transport-ui.ts';

const preferenceKey = 'kinetic.keyboard-shortcuts';

export function bindShortcuts(s: EditorState) {
  const setting = el<HTMLInputElement>('keyboard-shortcuts');
  try {
    setting.checked = localStorage.getItem(preferenceKey) !== 'off';
  } catch {
    // Storage may be unavailable; shortcuts remain usable in this session.
  }
  setting.addEventListener('change', () => {
    try {
      localStorage.setItem(preferenceKey, setting.checked ? 'on' : 'off');
    } catch {
      // The checkbox still controls shortcuts without persistent storage.
    }
  });
  s.board.addEventListener('keydown', (e) => {
    if (!setting.checked || e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      if (e.repeat) return;
      const delta = e.shiftKey ? 1 : 10;
      nudge(
        s,
        e.key === 'ArrowLeft' ? -delta : e.key === 'ArrowRight' ? delta : 0,
        e.key === 'ArrowUp' ? -delta : e.key === 'ArrowDown' ? delta : 0,
      );
    } else if (e.key === 'Enter' && s.placement) {
      e.preventDefault();
      el('place-center').click();
    } else if (e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) simulationAction(s, s.running ? 'pause' : 'play');
    } else if (e.key.toLowerCase() === 'v' || e.key === 'Escape') setTool(s, 'select');
    else if (e.key.toLowerCase() === 'h') setTool(s, 'pan');
    else if (e.key.toLowerCase() === 'r' && !e.repeat) rotate(s, 1);
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      if (!e.repeat) remove(s);
    }
  });
}
