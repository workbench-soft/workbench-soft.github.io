import { registerPaintPort } from './paint-port-registry.js';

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
  const unregister = registerPaintPort(target, 'tool-palette', port);
  return {
    update(active, sampling) {
      if (state.active === active && state.sampling === sampling) return;
      state = { active, sampling };
      for (const listener of listeners) listener(state);
    },
    destroy() {
      unregister();
      listeners.clear();
    },
  };
}
