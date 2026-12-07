import { registerPaintPort } from './paint-port-registry.js';
import type { ViewportPort, ViewportState } from '../ui/viewport-types';

type ViewportKey = keyof ViewportState;

export function viewportPresentation(zoom: number, wheelMode: ViewportState['wheelMode']): ViewportState {
  return {
    percent: Math.round(zoom * 100),
    canZoomIn: zoom < 8,
    canZoomOut: zoom > 0.01,
    wheelMode,
  };
}

// Only UI-visible changes are published, never the pointer or canvas pixels.
export function publishViewportPort(
  target: EventTarget,
  commands: ViewportPort['commands'],
  zoom: number,
  wheelMode: ViewportState['wheelMode'],
  releaseNative = () => {},
) {
  let state = viewportPresentation(zoom, wheelMode);
  const listeners = new Set<(state: ViewportState) => void>();
  let reactOwned = false;
  const port = {
    commands,
    claimReact() {
      if (reactOwned) return;
      reactOwned = true;
      releaseNative();
    },
    getState: () => state,
    subscribe(listener: (state: ViewportState) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const unregister = registerPaintPort(target, 'viewport-port', port);
  return {
    isReactOwned: () => reactOwned,
    setView(nextZoom: number, nextWheelMode: ViewportState['wheelMode']) {
      const next = viewportPresentation(nextZoom, nextWheelMode);
      if (Object.keys(next).every((key) => next[key as ViewportKey] === state[key as ViewportKey])) return;
      state = next;
      for (const listener of listeners) listener(state);
    },
    destroy() {
      unregister();
      listeners.clear();
    },
  };
}
