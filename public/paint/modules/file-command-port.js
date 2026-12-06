import { registerPaintPort } from './paint-port-registry.js';

/**
 * The framework-independent editor exposes commands and a small immutable snapshot.
 * The port carries no canvas data and only publishes when history availability changes.
 * @param {EventTarget} target
 * @param {{newImage: () => unknown, openPicker: () => unknown, openFile: (file: File) => unknown, toggleRecent: () => void, isRecentOpen: () => boolean, subscribeRecentOpen: (listener: () => void) => () => void, download: () => unknown, undo: () => unknown, redo: () => unknown}} commands
 * @param {{canUndo: boolean, canRedo: boolean}} initial
 * @param {() => void} [releaseNative]
 */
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
