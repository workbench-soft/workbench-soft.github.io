// Generated from src/paint/engine/layer-controls-port.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';
export function publishLayerControls(target, commands, initial, releaseNative = () => {}) {
  let state = initial;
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
  const unregister = registerPaintPort(target, 'layer-controls', port);
  return {
    isReactOwned: () => reactOwned,
    update(next) {
      if (Object.keys(next).every((key) => next[key] === state[key])) return;
      state = next;
      for (const listener of listeners) listener(state);
    },
    destroy() {
      unregister();
      listeners.clear();
    },
  };
}
