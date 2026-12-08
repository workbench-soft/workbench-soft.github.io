import { registerPaintPort } from './paint-port-registry.js';
import type { LayerControlsPort, LayerControlsState } from '../ui/layer-controls-types';

type ControlsKey = keyof LayerControlsState;

// Publish only changes to controls, never the raster or gesture state.
export function publishLayerControls(
  target: EventTarget,
  commands: LayerControlsPort['commands'],
  initial: LayerControlsState,
  releaseNative = () => {},
) {
  let state = initial;
  const listeners = new Set<(state: LayerControlsState) => void>();
  let reactOwned = false;
  const port = {
    commands,
    claimReact() {
      if (reactOwned) return;
      reactOwned = true;
      releaseNative();
    },
    getState: () => state,
    subscribe(listener: (state: LayerControlsState) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const unregister = registerPaintPort(target, 'layer-controls', port);
  return {
    isReactOwned: () => reactOwned,
    update(next: LayerControlsState) {
      if (Object.keys(next).every((key) => next[key as ControlsKey] === state[key as ControlsKey])) return;
      state = next;
      for (const listener of listeners) listener(state);
    },
    destroy() {
      unregister();
      listeners.clear();
    },
  };
}
