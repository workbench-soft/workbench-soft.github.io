// Publish only changes to controls, never the raster or gesture state.
/**
 * @typedef {{blend: string, opacity: number, canDelete: boolean, canMerge: boolean, canMoveUp: boolean, canMoveDown: boolean}} LayerControlsState
 * @param {EventTarget} target
 * @param {object} commands
 * @param {LayerControlsState} initial
 */
export function publishLayerControls(target, commands, initial) {
  let state = initial;
  const listeners = new Set();
  const port = {
    commands,
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  const request = (event) => event.detail?.(port);
  target.addEventListener('paint:request-layer-controls', request);
  target.dispatchEvent(new Event('paint:layer-controls-ready'));
  return {
    update(next) {
      if (Object.keys(next).every((key) => next[key] === state[key])) return;
      state = next;
      for (const listener of listeners) listener(state);
    },
    destroy() {
      target.removeEventListener('paint:request-layer-controls', request);
      listeners.clear();
    },
  };
}
