import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { encodeCorrectionMask } from '../engine/color-correction-mask.js';

// Capture final feather/antialias alpha, not geometry or the overlaid blue tint.
export function captureSelectionCorrectionMask() {
  const bounds = input.selectionBounds;
  if (!input.selected || !bounds) return undefined;
  const { x, y, w, h } = bounds;
  const rgba = surfaces.mc.getImageData(x, y, w, h).data;
  const alpha = new Uint8Array(w * h);
  for (let pixel = 0; pixel < alpha.length; pixel++) alpha[pixel] = rgba[pixel * 4 + 3];
  return encodeCorrectionMask({ x, y, width: w, height: h }, alpha, surfaces.mask);
}
