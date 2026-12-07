// Generated from src/paint/engine/upscale-result-view.ts. Do not edit directly.
export { createUpscaleResultView } from './upscale-result-state.js';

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
