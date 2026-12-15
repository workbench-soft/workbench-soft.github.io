// Generated from src/paint/engine/inpaint-preview.ts. Do not edit directly.
import { inpaintPreviewLabels } from './inpaint-preview-labels.js';
export function sampleInpaintPreview(source, bounds) {
  const scale = Math.min(1, 384 / Math.max(bounds.width, bounds.height));
  const width = Math.max(1, Math.round(bounds.width * scale));
  const height = Math.max(1, Math.round(bounds.height * scale));
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const row = bounds.top + Math.floor(((y + 0.5) * bounds.height) / height);
    for (let x = 0; x < width; x++) {
      const column = bounds.left + Math.floor(((x + 0.5) * bounds.width) / width);
      const from = (row * source.width + column) * 4;
      const to = (y * width + x) * 4;
      for (let channel = 0; channel < 4; channel++) data[to + channel] = source.data[from + channel];
    }
  }
  return { data, width, height };
}
function encode(canvas, pixels, bounds) {
  const sample = sampleInpaintPreview(pixels, bounds);
  canvas.width = sample.width;
  canvas.height = sample.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');
  ctx.putImageData(new ImageData(sample.data, sample.width, sample.height), 0, 0);
  return canvas.toDataURL();
}
function renderNativePreview(ownerDocument, preview) {
  const view = ownerDocument.defaultView;
  const dialog = ownerDocument.getElementById('aiDialog');
  if (!view || !view.HTMLDialogElement || !(dialog instanceof view.HTMLDialogElement)) return;
  const panel = dialog.querySelector('#aiPreview');
  if (!panel) throw new Error('The preview is unavailable. Reload Paint and try again.');
  panel.hidden = !preview;
  for (const side of ['before', 'after']) {
    const key = side === 'before' ? 'Before' : 'After';
    const image = panel.querySelector('#aiPreview' + key);
    const label = panel.querySelector('#aiPreview' + key + 'Label');
    if (!image || !label) throw new Error('The preview is unavailable. Reload Paint and try again.');
    if (preview) {
      image.src = preview[side];
      image.alt = preview.labels[side];
      label.textContent = preview.labels[side];
    } else {
      image.removeAttribute('src');
      image.alt = '';
      label.textContent = '';
    }
  }
  if (
    preview &&
    (ownerDocument.activeElement === ownerDocument.body || dialog.contains(ownerDocument.activeElement))
  ) {
    dialog.querySelector('#aiGenerate')?.focus({ preventScroll: true });
  }
}
export function reviewInpaint(input, locale, update) {
  if (input.signal.aborted) return Promise.resolve(false);
  const canvas = input.ownerDocument.createElement('canvas');
  const { width, height } = input.bounds;
  const before = encode(canvas, input.original, input.bounds);
  const after = encode(canvas, input.result, { left: 0, top: 0, width, height });
  const labels = inpaintPreviewLabels(locale);
  return new Promise((resolve, reject) => {
    let settled = false;
    function finish(accepted) {
      if (settled) return;
      settled = true;
      input.signal.removeEventListener('abort', cancel);
      try {
        update(null, '');
        renderNativePreview(input.ownerDocument, null);
        resolve(accepted && !input.signal.aborted);
      } catch (error) {
        reject(error);
      }
    }
    function cancel() {
      finish(false);
    }
    input.signal.addEventListener('abort', cancel, { once: true });
    try {
      const preview = { before, after, labels, apply: () => finish(true) };
      update(preview, labels.review);
      renderNativePreview(input.ownerDocument, preview);
    } catch (error) {
      settled = true;
      input.signal.removeEventListener('abort', cancel);
      update(null, '');
      reject(error);
    }
  });
}
