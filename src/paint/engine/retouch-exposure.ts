import { clamp, linearToSrgb8, luminance, smoothstep, srgbToLinear } from './color-correction-space.js';
import type { DirtyRegion } from './dirty-region.js';
import { retouchFootprint, type RetouchBrush, type RetouchPatch, type RetouchSelection } from './retouch-footprint.js';

export type Tone = 'all' | 'shadows' | 'midtones' | 'highlights';
type Dab = RetouchBrush & { ev: number; tone: Tone };

function tonalWeight(value: number, tone: Tone) {
  const aboveShadows = smoothstep(0.05, 0.35, value);
  const highlights = smoothstep(0.45, 0.85, value);
  if (tone === 'shadows') return 1 - aboveShadows;
  if (tone === 'highlights') return highlights;
  return tone === 'midtones' ? aboveShadows * (1 - highlights) : 1;
}

// Above half light, each extra stop halves the remaining headroom.
// Split a crossing at 0.5 so a sequence of smaller gains follows the same curve.
function exposureGain(peak: number, gain: number) {
  if (gain <= 1 || peak * gain <= 0.5) return gain;
  const remaining = peak >= 0.5 ? (1 - peak) / gain : 0.25 / (peak * gain);
  return (1 - remaining) / peak;
}

// The caller supplies a clipped, straight-RGBA brush patch and optional selection alpha.
// Coordinates and the returned changed bounds are relative to that patch.
export function applyExposureDab(patch: RetouchPatch, dab: Dab, selection?: RetouchSelection): DirtyRegion | null {
  const { width, data } = patch;
  const { ev, tone } = dab;
  const footprint = retouchFootprint(patch, dab, selection);
  if (!footprint || !Number.isFinite(ev) || !ev) return null;
  const exposure = clamp(ev, -1, 1);
  const { left, top, right, bottom } = footprint;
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
      const brush = footprint.weight(col, row);
      if (!brush) continue;
      const red = srgbToLinear[data[i]];
      const green = srgbToLinear[data[i + 1]];
      const blue = srgbToLinear[data[i + 2]];
      const peak = Math.max(red, green, blue);
      if (!peak) continue;
      const weight = tone === 'all' ? 1 : tonalWeight(luminance(red, green, blue), tone);
      if (!weight) continue;
      // A shared gain preserves linear RGB ratios.
      const gain = exposureGain(peak, 2 ** (exposure * brush * coverage * weight));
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
