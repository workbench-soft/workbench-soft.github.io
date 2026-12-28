// Some Safari canvases return 238 instead of 227 for this gray pair.
let fallback: boolean | undefined;
function needsSoftLight(owner: Document) {
  if (fallback !== undefined) return fallback;
  const canvas = owner.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d')!;
  const top = canvas.cloneNode() as HTMLCanvasElement;
  const gray = (target: CanvasRenderingContext2D, level: number) =>
    target.putImageData(new ImageData(new Uint8ClampedArray([level, level, level, 255]), 1), 0, 0);
  gray(ctx, 212);
  gray(top.getContext('2d')!, 221);
  ctx.globalCompositeOperation = 'soft-light';
  ctx.drawImage(top, 0, 0);
  fallback = Math.abs(ctx.getImageData(0, 0, 1, 1).data[1]! - 227) > 3;
  return fallback;
}

// W3C Compositing and Blending Level 1. ImageData uses straight channels.
export function softLight(back: Uint8ClampedArray, top: Uint8ClampedArray, opacity: number) {
  for (let i = 0; i < back.length; i += 4) {
    const a = (top[i + 3]! / 255) * opacity;
    if (!a) continue;
    const b = back[i + 3]! / 255;
    const alpha = a + b * (1 - a);
    for (let j = i; j < i + 3; j++) {
      const x = back[j]! / 255;
      const y = top[j]! / 255;
      const d = x <= 0.25 ? ((16 * x - 12) * x + 4) * x : Math.sqrt(x);
      const blend = x + (2 * y - 1) * (y <= 0.5 ? x * (1 - x) : d - x);
      back[j] = (255 * (a * ((1 - b) * y + b * blend) + (1 - a) * b * x)) / alpha;
    }
    back[i + 3] = 255 * alpha;
  }
}

export function drawSoftLight(
  display: CanvasRenderingContext2D,
  source: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
  sx = x,
  sy = y,
) {
  if (display.globalCompositeOperation !== 'soft-light' || !needsSoftLight(display.canvas.ownerDocument)) return false;
  if (!(source instanceof HTMLCanvasElement)) return false;
  const ctx = source.getContext('2d')!;
  const rows = Math.max(1, Math.floor(65536 / w));
  for (let offset = 0; offset < h; offset += rows) {
    const count = Math.min(rows, h - offset);
    const image = display.getImageData(x, y + offset, w, count);
    softLight(image.data, ctx.getImageData(sx, sy + offset, w, count).data, display.globalAlpha);
    display.putImageData(image, x, y + offset);
  }
  return true;
}
