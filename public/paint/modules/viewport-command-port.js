// Generated from src/paint/engine/viewport-command-port.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';
export function viewportPresentation(zoom, wheelMode) {
  return {
    percent: Math.round(zoom * 100),
    canZoomIn: zoom < 8,
    canZoomOut: zoom > 0.01,
    wheelMode,
  };
}
export function publishViewportPort(target, commands, zoom, wheelMode, releaseNative = () => {}) {
  let state = viewportPresentation(zoom, wheelMode);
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
  const unregister = registerPaintPort(target, 'viewport-port', port);
  return {
    isReactOwned: () => reactOwned,
    setView(nextZoom, nextWheelMode) {
      const next = viewportPresentation(nextZoom, nextWheelMode);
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
