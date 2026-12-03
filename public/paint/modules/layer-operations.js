import { blendMaskedPixel } from './pixel-blending.js';

// Merging flattens the visible document, so refuse to discard retained off-canvas content.
function hasHiddenContent(layer, getBounds) {
  const b = getBounds?.(layer.canvas);
  const epsilon = 1e-6;
  return (
    b &&
    (b.x < -epsilon ||
      b.y < -epsilon ||
      b.x + b.w > layer.canvas.width + epsilon ||
      b.y + b.h > layer.canvas.height + epsilon)
  );
}

/** @param {(canvas: HTMLCanvasElement) => {x: number, y: number, w: number, h: number} | null | undefined} [getBounds] */
export function canMergeDown(layers, activeId, getBounds) {
  const index = layers.findIndex((layer) => layer.id === activeId);
  if (index <= 0) return false;
  return [layers[index - 1], layers[index]].every(
    (layer) => layer.visible && !layer.locked && layer.blend === 'source-over' && !hasHiddenContent(layer, getBounds),
  );
}

/** @param {(canvas: HTMLCanvasElement) => {x: number, y: number, w: number, h: number} | null | undefined} [getBounds] */
export function mergeDown(layers, activeId, makeCanvas, getBounds) {
  if (!canMergeDown(layers, activeId, getBounds)) return null;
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
  const merged = { ...lower, canvas, opacity: 1, text: null, objectLayer: false };
  // A flattened composite is no longer the isolated smart object from either layer.
  delete merged.objectOrigin;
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
