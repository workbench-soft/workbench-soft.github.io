const empty = () => ({ result: null, original: null, showingOriginal: false, canUse: false });

export function createUpscaleResultView(renderNative) {
  let state = empty();
  const listeners = new Set();
  function update(next) {
    if (Object.keys(next).every((key) => Object.is(state[key], next[key]))) return;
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
      update({ result, original, showingOriginal: false, canUse: result.width * result.height <= maxPixels });
    },
    compare() {
      if (state.result && state.original) update({ ...state, showingOriginal: !state.showingOriginal });
    },
    clear() {
      update(empty());
    },
  };
}

export function drawUpscalePreview(canvas, source) {
  if (!source) {
    canvas.width = canvas.height = 1;
    return;
  }
  const scale = Math.min(1, 768 / Math.max(source.width, source.height));
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
}

export function renderNativeUpscaleResult($, state) {
  const canvas = $('upscalePreview');
  drawUpscalePreview(canvas, state.showingOriginal ? state.original : state.result);
  canvas.hidden = !state.result;
  $('upscalePreviewLabel').hidden = !state.result;
  $('upscalePreviewLabel').textContent = state.showingOriginal ? 'Preview: original image' : 'Preview: enhanced image';
  $('upscaleCompare').hidden = !state.original || !state.result;
  $('upscaleCompare').textContent = state.showingOriginal ? 'Show enhanced' : 'Show original';
  $('upscaleSave').hidden = !state.result;
  $('upscaleUse').hidden = !state.canUse;
}
