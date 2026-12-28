// Some Safari canvases return 238 instead of 227 for this gray pair.
// Color Burn can also discard layer opacity, so probe the modes independently.
const fallback: Partial<Record<GlobalCompositeOperation, boolean>> = {};
function probe(owner: Document, mode: 'soft-light' | 'color-burn') {
  const burn = mode === 'color-burn';
  const canvas = owner.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d')!;
  const top = canvas.cloneNode() as HTMLCanvasElement;
  const gray = (target: CanvasRenderingContext2D, level: number) =>
    target.putImageData(new ImageData(new Uint8ClampedArray([level, level, level, 255]), 1), 0, 0);
  gray(ctx, burn ? 37 : 212);
  gray(top.getContext('2d')!, burn ? 36 : 221);
  ctx.globalAlpha = burn ? 0.6 : 1;
  ctx.globalCompositeOperation = mode;
  ctx.drawImage(top, 0, 0);
  return Math.abs(ctx.getImageData(0, 0, 1, 1).data[1]! - (burn ? 15 : 227)) > 3;
}

// Recover the stored premultiplied level before division. Color Burn magnifies a second rounding.
function channel(bytes: Uint8ClampedArray, index: number, alpha: number) {
  return alpha ? Math.round((bytes[index]! * alpha) / 255) / alpha : 0;
}

// W3C Compositing and Blending Level 1. ImageData uses straight channels.
export function blendChannels(back: Uint8ClampedArray, top: Uint8ClampedArray, opacity: number, burn = false) {
  for (let i = 0; i < back.length; i += 4) {
    const a = (top[i + 3]! / 255) * opacity;
    if (!a) continue;
    if (!back[i + 3]) {
      back.set(top.subarray(i, i + 3), i);
      back[i + 3] = a * 255;
      continue;
    }
    const b = back[i + 3]! / 255;
    const alpha = a + b * (1 - a);
    for (let j = i; j < i + 3; j++) {
      const x = channel(back, j, back[i + 3]!);
      const y = channel(top, j, top[i + 3]!);
      const d = x <= 0.25 ? ((16 * x - 12) * x + 4) * x : Math.sqrt(x);
      const blend = burn
        ? x === 1
          ? 1
          : y === 0
            ? 0
            : Math.max(0, 1 - (1 - x) / y)
        : x + (2 * y - 1) * (y <= 0.5 ? x * (1 - x) : d - x);
      back[j] = (255 * (a * ((1 - b) * y + b * blend) + (1 - a) * b * x)) / alpha;
    }
    back[i + 3] = 255 * alpha;
  }
}

export function drawCheckedBlend(
  display: CanvasRenderingContext2D,
  source: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
  sx = x,
  sy = y,
) {
  const mode = display.globalCompositeOperation;
  if (mode !== 'soft-light' && mode !== 'color-burn') return false;
  if (!(fallback[mode] ??= probe(display.canvas.ownerDocument, mode))) return false;
  if (!(source instanceof HTMLCanvasElement)) return false;
  const ctx = source.getContext('2d')!;
  const rows = Math.max(1, Math.floor(65536 / w));
  for (let offset = 0; offset < h; offset += rows) {
    const count = Math.min(rows, h - offset);
    const image = display.getImageData(x, y + offset, w, count);
    blendChannels(
      image.data,
      ctx.getImageData(sx, sy + offset, w, count).data,
      display.globalAlpha,
      mode === 'color-burn',
    );
    display.putImageData(image, x, y + offset);
  }
  return true;
}
