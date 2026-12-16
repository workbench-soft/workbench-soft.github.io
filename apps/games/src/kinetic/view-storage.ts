import type { EditorState } from './state.ts';
import { browserStorage } from './library-preferences.ts';
import { applyView, captureView, decodeView, VIEW_KEY } from './view-preferences.ts';
import { enableScene } from './scene-control.ts';
import { updateToolbar } from './toolbar-ui.ts';
import { restoreRenderQuality } from './quality-control.ts';

export function restoreView(s: EditorState) {
  restoreRenderQuality(s);
  try {
    const saved = decodeView(browserStorage()?.getItem(VIEW_KEY) ?? null);
    if (saved) {
      applyView(s, saved);
      if (s.orbit) void enableScene(s);
    }
  } catch {
    /* View preferences do not block the editor. */
  }
  updateToolbar(s);
}

// Initial mission framing runs before the local checkpoint is available.
export function restoreRunView(s: EditorState, runId: string) {
  try {
    const saved = decodeView(browserStorage()?.getItem(VIEW_KEY) ?? null);
    if (saved?.runId === runId) applyView(s, saved);
  } catch {
    /* Keep the fitted mission when preferences are unavailable. */
  }
}

export function saveView(s: EditorState) {
  try {
    const value = JSON.stringify({ ...captureView(s), runId: s.runControl?.runId });
    if (decodeView(value)) browserStorage()?.setItem(VIEW_KEY, value);
  } catch {
    /* Local project saving has a separate error status. */
  }
}

export function bindViewStorage(s: EditorState) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const save = () => {
    clearTimeout(timer);
    saveView(s);
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(save, 700);
  };
  for (const event of ['pointerup', 'pointercancel', 'keyup', 'wheel', 'click'])
    window.addEventListener(event, schedule, { passive: true });
  window.addEventListener('change', (event) => {
    if (event.target === document.getElementById('view-options')) schedule();
  });
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save();
  });
}
