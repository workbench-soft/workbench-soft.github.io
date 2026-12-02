import { blendMaskedPixel } from './pixel-blending.js';

export function canMergeDown(layers, activeId) {
  const index = layers.findIndex((layer) => layer.id === activeId);
  if (index <= 0) return false;
  return [layers[index - 1], layers[index]].every(
    (layer) => layer.visible && !layer.locked && layer.blend === 'source-over',
  );
}

export function mergeDown(layers, activeId, makeCanvas) {
  if (!canMergeDown(layers, activeId)) return null;
  const index = layers.findIndex((layer) => layer.id === activeId);
  const lower = layers[index - 1];
  const upper = layers[index];
  const canvas = makeCanvas();
  canvas.width = lower.canvas.width;
  canvas.height = lower.canvas.height;
  const ctx = canvas.getContext('2d');
  for (const layer of [lower, upper]) {
    ctx.globalAlpha = layer.opacity;
    ctx.drawImage(layer.canvas, 0, 0);
  }
  const merged = { ...lower, canvas, opacity: 1, text: null };
  const next = layers.slice();
  next.splice(index - 1, 2, merged);
  return { layers: next, activeId: merged.id };
}

// Replace only the selected coverage, keeping the original alpha math correct.
export function fillSelectionPixels(pixels, mask, hex) {
  const rgb = Uint8ClampedArray.from([
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
    255,
  ]);
  for (let i = 0; i < pixels.length; i += 4) {
    blendMaskedPixel(pixels, i, rgb, 0, mask[i + 3] / 255);
  }
}

// A cached thumbnail canvas cannot be attached to two layer rows at once.
export function copyThumbnail(source, makeCanvas) {
  const copy = makeCanvas();
  copy.width = source.width;
  copy.height = source.height;
  copy.className = 'layer-thumb';
  copy.setAttribute('aria-hidden', 'true');
  copy.getContext('2d').drawImage(source, 0, 0);
  return copy;
}
