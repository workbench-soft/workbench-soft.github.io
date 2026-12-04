import { validExportSize } from './export-image.js';

type CanvasSize = { width: number; height: number };
export type UpscaleResultState<C = HTMLCanvasElement> = {
  result: C | null;
  original: C | null;
  showingOriginal: boolean;
  canUse: boolean;
};
const empty = <C>(): UpscaleResultState<C> => ({ result: null, original: null, showingOriginal: false, canUse: false });

export function createUpscaleResultView<C extends CanvasSize = HTMLCanvasElement>(
  renderNative: (state: UpscaleResultState<C>) => void,
) {
  let state = empty<C>();
  const listeners = new Set<() => void>();
  function update(next: UpscaleResultState<C>) {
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
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    complete(result: C, original: C, maxPixels: number) {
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
      update(empty<C>());
    },
  };
}
