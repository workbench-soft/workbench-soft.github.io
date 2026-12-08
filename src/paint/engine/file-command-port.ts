import { registerPaintPort } from './paint-port-registry.js';
import type { FileCommandPort, HistoryAvailability } from '../ui/file-toolbar-types';

// The editor owns commands and publishes only changes in history availability.
export function publishFileCommandPort(
  target: EventTarget,
  commands: FileCommandPort['commands'],
  initial: HistoryAvailability,
  releaseNative = () => {},
) {
  let history = initial;
  let reactOwned = false;
  const listeners = new Set<(history: HistoryAvailability) => void>();
  const port = {
    commands,
    claimReact() {
      if (reactOwned) return;
      reactOwned = true;
      releaseNative();
    },
    getHistory: () => history,
    subscribe(listener: (history: HistoryAvailability) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const unregister = registerPaintPort(target, 'file-port', port);
  return {
    isReactOwned: () => reactOwned,
    setHistory(canUndo: boolean, canRedo: boolean) {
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
