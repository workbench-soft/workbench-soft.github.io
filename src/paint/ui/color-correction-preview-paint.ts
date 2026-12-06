import type { ColorScopeInput } from '../engine/color-correction-scope-types';

function imageData(pixels: Uint8ClampedArray, width: number, height: number) {
  const view =
    pixels.buffer instanceof ArrayBuffer
      ? new Uint8ClampedArray(pixels.buffer, pixels.byteOffset, pixels.length)
      : new Uint8ClampedArray(pixels);
  return new ImageData(view, width, height);
}

export function paintCorrectionPreview(
  canvas: HTMLCanvasElement,
  source: ColorScopeInput,
  beforePixels: Uint8ClampedArray,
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
  if (cut > 0) ctx.putImageData(imageData(beforePixels, width, height), 0, 0, 0, 0, cut, height);
  if (cut < width) ctx.putImageData(imageData(corrected, width, height), 0, 0, cut, 0, width - cut, height);
}
