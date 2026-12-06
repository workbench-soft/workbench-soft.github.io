// Generated from src/paint/engine/upscale-result-state.ts. Do not edit directly.
import { validExportSize } from './export-image.js';
const empty = () => ({ result: null, original: null, showingOriginal: false, canUse: false });
export function createUpscaleResultView(renderNative) {
  let state = empty();
  const listeners = new Set();
  function update(next) {
    if (
      state.result === next.result &&
      state.original === next.original &&
      state.showingOriginal === next.showingOriginal &&
      state.canUse === next.canUse
    )
      return;
    state = next;
    if (listeners.size) {
      for (const listener of listeners) listener();
    } else renderNative(state);
  }
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    complete(result, original, maxPixels) {
      update({
        result,
        original,
        showingOriginal: false,
        canUse: validExportSize(result.width, result.height, maxPixels),
      });
    },
    compare() {
      if (state.result && state.original) update({ ...state, showingOriginal: !state.showingOriginal });
    },
    clear() {
      update(empty());
    },
  };
}
