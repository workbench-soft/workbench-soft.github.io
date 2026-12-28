// Some Safari canvases return 238 instead of 227 for the green channel.
// Color Burn can also discard layer opacity, so probe the modes independently.
const fallback: Partial<Record<GlobalCompositeOperation, boolean>> = {};
const samples = {
  'soft-light': [212, 255, 221, 255, 1, 227],
  'color-burn': [37, 255, 36, 255, 0.6, 15],
  'color-dodge': [106, 178, 247, 243, 1, 248],
} as const;
type Mode = keyof typeof samples;

function probe(owner: Document, mode: Mode) {
  const [base, alpha, source, coverage, opacity, expected] = samples[mode];
  const canvas = owner.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d')!;
  const top = canvas.cloneNode() as HTMLCanvasElement;
  const gray = (target: CanvasRenderingContext2D, level: number, a: number) =>
    target.putImageData(new ImageData(new Uint8ClampedArray([level, level, level, a]), 1), 0, 0);
  gray(ctx, base, alpha);
  gray(top.getContext('2d')!, source, coverage);
  ctx.globalAlpha = opacity;
  ctx.globalCompositeOperation = mode;
  ctx.drawImage(top, 0, 0);
  return Math.abs(ctx.getImageData(0, 0, 1, 1).data[1]! - expected) > 3;
}

// Recover the stored premultiplied level before division. Color Burn magnifies a second rounding.
function channel(bytes: Uint8ClampedArray, index: number, alpha: number) {
  return alpha ? Math.round((bytes[index]! * alpha) / 255) / alpha : 0;
}

function dodge(x: number, y: number) {
  return x ? Math.min(1, x / (1 - y)) : 0;
}

// W3C Compositing and Blending Level 1. ImageData uses straight channels.
export function blendChannels(
  back: Uint8ClampedArray,
  top: Uint8ClampedArray,
  opacity: number,
  mode: Mode = 'soft-light',
) {
  for (let i = 0; i < back.length; i += 4) {
    const a = (top[i + 3]! / 255) * opacity;
    if (!a) continue;
    const b = back[i + 3]! / 255;
    const alpha = a + b * (1 - a);
    for (let j = i; j < i + 3; j++) {
      const x = channel(back, j, back[i + 3]!);
      const y = channel(top, j, top[i + 3]!);
      const d = x <= 0.25 ? ((16 * x - 12) * x + 4) * x : Math.sqrt(x);
      const blend =
        mode === 'color-dodge'
          ? dodge(x, y)
          : mode === 'color-burn'
            ? 1 - dodge(1 - x, 1 - y)
            : x + (2 * y - 1) * (y <= 0.5 ? x * (1 - x) : d - x);
      back[j] = !b ? top[j]! : (255 * (a * ((1 - b) * y + b * blend) + (1 - a) * b * x)) / alpha;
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
  const mode = display.globalCompositeOperation as Mode;
  if (!samples[mode] || !w || !h) return false;
  if (!(fallback[mode] ??= probe(display.canvas.ownerDocument, mode))) return false;
  if (!(source instanceof HTMLCanvasElement)) return false;
  const ctx = source.getContext('2d')!;
  const rows = Math.max(1, Math.floor(65536 / w));
  for (let offset = 0; offset < h; offset += rows) {
    const count = Math.min(rows, h - offset);
    const image = display.getImageData(x, y + offset, w, count);
    blendChannels(image.data, ctx.getImageData(sx, sy + offset, w, count).data, display.globalAlpha, mode);
    display.putImageData(image, x, y + offset);
  }
  return true;
}
