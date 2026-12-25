import { defaultAdvancedCorrection } from '../src/paint/engine/color-correction-recipe.js';
import { encodeCorrectionMask, type CorrectionMask } from '../src/paint/engine/color-correction-mask.js';
import type { CorrectionRecord } from '../src/paint/engine/color-correction-stack.js';
import type { calculateColorScopes } from '../src/paint/engine/color-correction-scopes.js';

export const size = { width: 517, height: 265 };
export const makeCanvas = () => document.createElement('canvas');
export const noop = () => {};
export const yieldControl = () => Promise.resolve();

export function source(seed: number) {
  const canvas = makeCanvas();
  Object.assign(canvas, size);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const pixels = ctx.createImageData(size.width, size.height);
  for (let p = 0; p < size.width * size.height; p++) {
    pixels.data.set([(p * 7 + seed) % 256, (p * 13 + seed) % 256, (p * 19 + seed) % 256, (p * 3 + seed) % 256], p * 4);
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

export const read = (canvas: HTMLCanvasElement) =>
  canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;

export function recipe(exposure: number) {
  const settings = defaultAdvancedCorrection();
  settings.values.exposure = exposure;
  settings.advanced.grading.midtones.saturation = 12;
  return settings;
}

export function record(id: string, exposure: number, enabled: boolean, mask?: CorrectionMask): CorrectionRecord {
  return { id: id.repeat(32), recipe: recipe(exposure), enabled, ...(mask ? { mask } : {}) };
}

export function selection() {
  const bounds = { x: 17, y: 104, width: 190, height: 143 };
  const alpha = Uint8Array.from({ length: bounds.width * bounds.height }, (_, i) => (i * 11) % 256);
  const mask = encodeCorrectionMask(bounds, alpha, size);
  const full = new Uint8Array(size.width * size.height);
  for (let y = 0; y < bounds.height; y++) {
    full.set(alpha.subarray(y * bounds.width, (y + 1) * bounds.width), (bounds.y + y) * size.width + bounds.x);
  }
  return { mask, full };
}

// The share of the expected total that sits elsewhere. It is 0 for equal data.
function difference(a: ArrayLike<number>, b: ArrayLike<number>) {
  let moved = 0;
  let total = 0;
  for (let i = 0; i < b.length; i++) {
    moved += Math.abs(a[i]! - b[i]!);
    total += Math.abs(b[i]!);
  }
  return moved / total;
}

export function equalBytes(a: ArrayLike<number>, b: ArrayLike<number>, label: string, allowed = 0) {
  if (a.length !== b.length) throw new Error(`${label}: size mismatch`);
  if (allowed) {
    const share = difference(a, b);
    if (!(share <= allowed)) throw new Error(`${label}: ${share} of the total differs, ${allowed} is allowed`);
    return;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) throw new Error(`${label}: index ${i}, ${a[i]} != ${b[i]}`);
  }
}

export function equalScopes(a: ReturnType<typeof calculateColorScopes>, b: typeof a, allowed = 0) {
  equalBytes(
    [a.coveredPixels, ...Object.values(a.clipping)],
    [b.coveredPixels, ...Object.values(b.clipping)],
    'coverage',
    allowed,
  );
  const densities = (s: typeof a) => [
    ...Object.values(s.histograms),
    s.waveform,
    ...Object.values(s.parade),
    s.vectorscope,
  ];
  const expected = densities(b);
  densities(a).forEach((array, index) => equalBytes(array, expected[index], `density ${index}`, allowed));
}

export async function rejects(work: Promise<unknown>, message: string) {
  try {
    await work;
  } catch (error) {
    if (error instanceof Error && error.message === message) return;
    throw error;
  }
  throw new Error(`Expected rejection: ${message}`);
}
