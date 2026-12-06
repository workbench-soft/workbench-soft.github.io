import { encodeCorrectionMask } from './color-correction-mask.js';

type Bounds = { x: number; y: number; w: number; h: number };
type Size = { width: number; height: number };

// Preserve the exact antialiased selection alpha; never sample the overlay tint.
export function captureCorrectionSelectionAlpha(
  context: CanvasRenderingContext2D,
  bounds: Bounds,
  size: Size,
) {
  const { x, y, w, h } = bounds;
  const rgba = context.getImageData(x, y, w, h).data;
  const alpha = new Uint8Array(w * h);
  for (let pixel = 0; pixel < alpha.length; pixel++) alpha[pixel] = rgba[pixel * 4 + 3];
  return encodeCorrectionMask({ x, y, width: w, height: h }, alpha, size);
}
