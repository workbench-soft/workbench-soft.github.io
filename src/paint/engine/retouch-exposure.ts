import { clamp, linearToSrgb8, luminance, smoothstep, srgbToLinear } from './color-correction-space.js';
import type { DirtyRegion } from './dirty-region.js';

type Tone = 'all' | 'shadows' | 'midtones' | 'highlights';
type Patch = { width: number; height: number; data: Uint8ClampedArray };
type Dab = { x: number; y: number; size: number; ev: number; feather: number; tone: Tone };

function tonalWeight(value: number, tone: Tone) {
  const aboveShadows = smoothstep(0.05, 0.35, value);
  const highlights = smoothstep(0.45, 0.85, value);
  if (tone === 'shadows') return 1 - aboveShadows;
  if (tone === 'highlights') return highlights;
  return tone === 'midtones' ? aboveShadows * (1 - highlights) : 1;
}

// The caller supplies a clipped, straight-RGBA brush patch and optional selection alpha.
// Coordinates and the returned changed bounds are relative to that patch.
export function applyExposureDab(
  patch: Patch,
  dab: Dab,
  selection?: Uint8Array | Uint8ClampedArray,
): DirtyRegion | null {
  const { width, height, data } = patch;
  const { x, y, size, ev, feather, tone } = dab;
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 202 ||
    height > 202 ||
    data.length !== width * height * 4 ||
    (selection && selection.length !== width * height)
  )
    throw new RangeError('Invalid exposure brush patch.');
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(ev) ||
    !Number.isFinite(size) ||
    !Number.isFinite(feather) ||
    !ev ||
    size <= 0
  )
    return null;

  const radius = Math.min(200, size) / 2;
  const inner = Math.max(0, radius * (1 - clamp(feather, 0, 1)) - 0.5);
  const outer = radius + 0.5;
  const exposure = clamp(ev, -1, 1);
  const left = Math.max(0, Math.floor(x - outer));
  const top = Math.max(0, Math.floor(y - outer));
  const right = Math.min(width, Math.ceil(x + outer));
  const bottom = Math.min(height, Math.ceil(y + outer));
  let minX = right,
    minY = bottom,
    maxX = -1,
    maxY = -1;
  for (let row = top; row < bottom; row++) {
    for (let col = left; col < right; col++) {
      const pixel = row * width + col;
      const i = pixel * 4;
      const coverage = selection ? selection[pixel] / 255 : 1;
      if (!data[i + 3] || !coverage) continue;
      const brush = 1 - smoothstep(inner, outer, Math.hypot(col + 0.5 - x, row + 0.5 - y));
      if (!brush) continue;
      const red = srgbToLinear[data[i]];
      const green = srgbToLinear[data[i + 1]];
      const blue = srgbToLinear[data[i + 2]];
      const peak = Math.max(red, green, blue);
      if (!peak) continue;
      const weight = tone === 'all' ? 1 : tonalWeight(luminance(red, green, blue), tone);
      if (!weight) continue;
      // One gain for all channels preserves linear RGB ratios. Limit positive
      // gain to the brightest channel's headroom before quantizing to sRGB.
      const gain = Math.min(1 / peak, 2 ** (exposure * brush * coverage * weight));
      const r = linearToSrgb8(red * gain);
      const g = linearToSrgb8(green * gain);
      const b = linearToSrgb8(blue * gain);
      if (r === data[i] && g === data[i + 1] && b === data[i + 2]) continue;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      minX = Math.min(minX, col);
      minY = Math.min(minY, row);
      maxX = Math.max(maxX, col);
      maxY = Math.max(maxY, row);
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
