import { registerPaintPort } from './paint-port-registry.js';

// Publish only changes to controls, never the raster or gesture state.
/**
 * @typedef {{blend: string, opacity: number, canEditProperties?: boolean, canAdd?: boolean, canDuplicate?: boolean, canRename?: boolean, canDelete: boolean, canMerge: boolean, canMoveUp: boolean, canMoveDown: boolean}} LayerControlsState
 * @param {EventTarget} target
 * @param {object} commands
 * @param {LayerControlsState} initial
 * @param {() => void} [releaseNative]
 */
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
