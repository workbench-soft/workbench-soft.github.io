/**
 * @param {EventTarget} target
 * @param {{activate: (id: string, focusCanvas: boolean) => void, upscale: () => void}} commands
 * @param {string} active
 */
export function publishToolPalette(target, commands, active) {
  let state = { active, sampling: false };
  const listeners = new Set();
  const port = {
    commands,
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const request = (event) => event.detail?.(port);
  target.addEventListener('paint:request-tool-palette', request);
  target.dispatchEvent(new Event('paint:tool-palette-ready'));
  return {
    update(active, sampling) {
      if (state.active === active && state.sampling === sampling) return;
      state = { active, sampling };
      for (const listener of listeners) listener(state);
    },
    destroy() {
      target.removeEventListener('paint:request-tool-palette', request);
      listeners.clear();
    },
  };
}
