// Generated from src/paint/engine/file-command-port.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';
export function publishFileCommandPort(target, commands, initial, releaseNative = () => {}) {
  let history = initial;
  let reactOwned = false;
  const listeners = new Set();
  const port = {
    commands,
    claimReact() {
      if (reactOwned) return;
      reactOwned = true;
      releaseNative();
    },
    getHistory: () => history,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const unregister = registerPaintPort(target, 'file-port', port);
  return {
    isReactOwned: () => reactOwned,
    setHistory(canUndo, canRedo) {
      if (history.canUndo === canUndo && history.canRedo === canRedo) return;
      history = { canUndo, canRedo };
      for (const listener of listeners) listener(history);
    },
    destroy() {
      unregister();
      listeners.clear();
    },
  };
}
