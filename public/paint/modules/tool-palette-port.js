// Generated from src/paint/engine/tool-palette-port.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';
export function publishToolPalette(target, commands, active, releaseNative = () => {}) {
  let state = { active, sampling: false };
  const listeners = new Set();
  let reactOwned = false;
  const port = {
    commands,
    claimReact() {
      if (reactOwned) return;
      reactOwned = true;
      releaseNative();
    },
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const unregister = registerPaintPort(target, 'tool-palette', port);
  return {
    isReactOwned: () => reactOwned,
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
