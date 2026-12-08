// Generated from src/paint/engine/upscale-feedback.ts. Do not edit directly.
export function createUpscaleFeedback(renderNative) {
  let state = { dimensions: '', status: '', running: false, progress: null };
  const listeners = new Set();
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(patch) {
      if ('progress' in patch) {
        const value = patch.progress;
        patch = { ...patch, progress: Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : null };
      }
      if (Object.keys(patch).every((key) => Object.is(state[key], patch[key]))) return;
      state = { ...state, ...patch };
      if (listeners.size) {
        for (const listener of listeners) listener();
      } else renderNative(state);
    },
  };
}
export function renderNativeUpscaleFeedback($, state) {
  $('upscaleDimensions').textContent = state.dimensions;
  $('upscaleStatus').textContent = state.status;
  const progress = $('upscaleProgress');
  progress.hidden = !state.running;
  if (state.progress === null) progress.removeAttribute('value');
  else progress.value = state.progress;
}
