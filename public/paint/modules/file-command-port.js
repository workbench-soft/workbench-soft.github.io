/**
 * The framework-independent editor exposes commands and a small immutable snapshot.
 * The port carries no canvas data and only publishes when history availability changes.
 * @param {EventTarget} target
 * @param {{newImage: () => unknown, openPicker: () => unknown, openFile: (file: File) => unknown, toggleRecent: () => void, isRecentOpen: () => boolean, subscribeRecentOpen: (listener: () => void) => () => void, download: () => unknown, undo: () => unknown, redo: () => unknown}} commands
 * @param {{canUndo: boolean, canRedo: boolean}} initial
 */
export function publishFileCommandPort(target, commands, initial) {
  let history = initial;
  const listeners = new Set();
  const port = {
    commands,
    getHistory: () => history,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const request = (event) => event.detail?.(port);
  target.addEventListener('paint:request-file-port', request);
  target.dispatchEvent(new Event('paint:file-port-ready'));
  return {
    setHistory(canUndo, canRedo) {
      if (history.canUndo === canUndo && history.canRedo === canRedo) return;
      history = { canUndo, canRedo };
      for (const listener of listeners) listener(history);
    },
    destroy() {
      target.removeEventListener('paint:request-file-port', request);
      listeners.clear();
    },
  };
}
