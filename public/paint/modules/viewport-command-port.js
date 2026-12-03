import { registerPaintPort } from './paint-port-registry.js';

export function viewportPresentation(zoom, wheelMode) {
  return {
    percent: Math.round(zoom * 100),
    canZoomIn: zoom < 8,
    canZoomOut: zoom > 0.01,
    wheelMode,
  };
}

// Only UI-visible changes are published, never the pointer or canvas pixels.
export function publishViewportPort(target, commands, zoom, wheelMode) {
  let state = viewportPresentation(zoom, wheelMode);
  const listeners = new Set();
  const port = {
    commands,
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const unregister = registerPaintPort(target, 'viewport-port', port);
  return {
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
