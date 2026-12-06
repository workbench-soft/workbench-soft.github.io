import type { ColorScopeInput } from '../engine/color-correction-scope-types';

export function paintCorrectionPreview(
  canvas: HTMLCanvasElement,
  source: ColorScopeInput,
  corrected: Uint8ClampedArray,
  split: number,
) {
  const { width, height } = source;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Preview context unavailable.');
  const cut = Math.round((width * split) / 100);
  const before = new ImageData(new Uint8ClampedArray(source.pixels), width, height);
  const after = new ImageData(new Uint8ClampedArray(corrected), width, height);
  if (cut > 0) ctx.putImageData(before, 0, 0, 0, 0, cut, height);
  if (cut < width) ctx.putImageData(after, 0, 0, cut, 0, width - cut, height);
}
