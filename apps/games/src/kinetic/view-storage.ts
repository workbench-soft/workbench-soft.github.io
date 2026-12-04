import type { EditorState } from './state.ts';
import { browserStorage } from './library-preferences.ts';
import { applyView, captureView, decodeView, VIEW_KEY } from './view-preferences.ts';
import { enableScene } from './scene-control.ts';
import { updateToolbar } from './toolbar-ui.ts';

export function restoreView(s: EditorState) {
  try {
    const saved = decodeView(browserStorage()?.getItem(VIEW_KEY) ?? null);
    if (!saved) return;
    applyView(s, saved);
    if (s.orbit) void enableScene(s);
    updateToolbar(s);
  } catch {
    /* View preferences do not block the editor. */
  }
}

export function bindViewStorage(s: EditorState) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const save = () => {
    clearTimeout(timer);
    try {
      const value = JSON.stringify(captureView(s));
      if (decodeView(value)) browserStorage()?.setItem(VIEW_KEY, value);
    } catch {
      /* Local project saving has a separate error status. */
    }
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(save, 700);
  };
  for (const event of ['pointerup', 'pointercancel', 'keyup', 'wheel', 'click'])
    window.addEventListener(event, schedule, { passive: true });
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save();
  });
}
