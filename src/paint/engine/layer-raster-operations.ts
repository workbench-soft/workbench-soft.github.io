import { blendMaskedPixel } from './pixel-blending.js';
import type { DirtyRegion } from './dirty-region.js';

type RasterLayer = {
  id: number;
  canvas: HTMLCanvasElement;
  visible: boolean;
  locked: boolean;
  blend: string;
  opacity: number;
  text?: unknown;
  objectLayer?: boolean;
  objectOrigin?: unknown;
};
type BoundsReader = (canvas: HTMLCanvasElement) => DirtyRegion | null | undefined;

// Merging flattens the visible document, so refuse to discard retained off-canvas content.
function hasHiddenContent(layer: RasterLayer, getBounds?: BoundsReader) {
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

export function canMergeDown(layers: readonly RasterLayer[], activeId: number, getBounds?: BoundsReader) {
  const index = layers.findIndex((layer) => layer.id === activeId);
  if (index <= 0) return false;
  return [layers[index - 1]!, layers[index]!].every(
    (layer) => layer.visible && !layer.locked && layer.blend === 'source-over' && !hasHiddenContent(layer, getBounds),
  );
}

export function mergeDown<T extends RasterLayer>(
  layers: readonly T[],
  activeId: number,
  makeCanvas: () => HTMLCanvasElement,
  getBounds?: BoundsReader,
) {
  if (!canMergeDown(layers, activeId, getBounds)) return null;
  const index = layers.findIndex((layer) => layer.id === activeId);
  const lower = layers[index - 1]!;
  const upper = layers[index]!;
  const canvas = makeCanvas();
  canvas.width = lower.canvas.width;
  canvas.height = lower.canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');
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
export function fillSelectionPixels(pixels: Uint8ClampedArray, mask: Uint8ClampedArray, hex: string) {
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
