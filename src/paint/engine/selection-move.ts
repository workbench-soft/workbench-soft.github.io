import { solveInpaint } from './inpaint-solve.js';
import { fillHarmonic } from './inpaint-harmonic.js';
import { uniformRepair } from './inpaint-uniform.js';
import { blendMaskedPixel } from './pixel-blending.js';

type Bounds = { x: number; y: number; w: number; h: number };
type Canvas = HTMLCanvasElement;
type Factory = () => Canvas;

const smooth = { uniformRepair, fillHarmonic };

// A bounded repair is fast even on large documents. Only masked source pixels change.
export function repairRegion(
  source: Canvas,
  mask: Canvas,
  bounds: Bounds,
  makeCanvas: Factory,
  origin = { x: 0, y: 0 },
) {
  const pad = 16;
  const x = Math.max(0, bounds.x - pad);
  const y = Math.max(0, bounds.y - pad);
  const w = Math.min(source.width - x, bounds.x + bounds.w + pad - x);
  const h = Math.min(source.height - y, bounds.y + bounds.h + pad - y);
  const scale = Math.min(1, 256 / Math.max(w, h));
  const sw = Math.max(1, Math.round(w * scale));
  const sh = Math.max(1, Math.round(h * scale));
  const scratch = makeCanvas();
  scratch.width = sw;
  scratch.height = sh;
  const ctx = scratch.getContext('2d')!;
  ctx.drawImage(source, x, y, w, h, 0, 0, sw, sh);
  const pixels = ctx.getImageData(0, 0, sw, sh);
  ctx.clearRect(0, 0, sw, sh);
  ctx.drawImage(
    mask,
    ((origin.x - x) * sw) / w,
    ((origin.y - y) * sh) / h,
    (mask.width * sw) / w,
    (mask.height * sh) / h,
  );
  const coverage = ctx.getImageData(0, 0, sw, sh);
  if (!coverage.data.some((v, i) => i % 4 === 3 && !v)) return null;
  pixels.data.set(solveInpaint(sw, sh, pixels.data, coverage.data, smooth));
  ctx.putImageData(pixels, 0, 0);
  const patch = makeCanvas();
  patch.width = bounds.w;
  patch.height = bounds.h;
  const pc = patch.getContext('2d')!;
  pc.drawImage(scratch, x - bounds.x, y - bounds.y, w, h);
  return pc.getImageData(0, 0, bounds.w, bounds.h);
}

// Preserve holes in the mask and discard near-identical opaque background pixels
// inside a smart mask, using the estimated surrounding background as evidence.
export function separateObjectPixels(
  original: Uint8ClampedArray,
  coverage: Uint8ClampedArray,
  repaired?: Uint8ClampedArray | null,
  refine = false,
) {
  const object = new Uint8ClampedArray(original.length);
  const background = new Uint8ClampedArray(original);
  let count = 0;
  for (let i = 0; i < original.length; i += 4) {
    let alpha = coverage[i + 3] / 255;
    if (!alpha || !original[i + 3]) continue;
    if (refine && repaired && original[i + 3] === 255 && repaired[i + 3] >= 250) {
      const difference = Math.max(
        Math.abs(original[i] - repaired[i]),
        Math.abs(original[i + 1] - repaired[i + 1]),
        Math.abs(original[i + 2] - repaired[i + 2]),
      );
      if (difference <= 9) {
        coverage[i + 3] = 0;
        alpha = 0;
      }
    }
    if (!alpha) continue;
    object[i] = original[i];
    object[i + 1] = original[i + 1];
    object[i + 2] = original[i + 2];
    object[i + 3] = Math.round(original[i + 3] * alpha);
    count++;
    if (repaired) blendMaskedPixel(background, i, repaired, i, alpha);
    else background[i + 3] = Math.round(original[i + 3] * (1 - alpha));
  }
  return { object, background, count };
}

export function extractManualObject(source: Canvas, mask: Canvas, bounds: Bounds, makeCanvas: Factory, cut: boolean) {
  const { x, y, w, h } = bounds;
  const pixels = source.getContext('2d')!.getImageData(x, y, w, h);
  const coverage = mask.getContext('2d')!.getImageData(x, y, w, h);
  const repaired = cut ? repairRegion(source, mask, bounds, makeCanvas) : null;
  const separated = separateObjectPixels(pixels.data, coverage.data, repaired?.data);
  return { bounds, pixels, coverage, ...separated };
}
