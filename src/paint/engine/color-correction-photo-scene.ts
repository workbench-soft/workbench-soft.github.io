import type { ColorScopeInput } from './color-correction-scope-types.js';
import type { CorrectionMetrics } from './color-correction-measure.js';
import { visitCorrectionSample } from './color-correction-sample.js';
export function classify({ pixels, mask, width }: ColorScopeInput, m: CorrectionMetrics) {
  let face = 0,
    skin = 0,
    sky = 0,
    food = 0,
    texture = 0;
  const bins = new Float64Array(32);
  visitCorrectionSample(pixels, mask, (i, w) => {
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2];
    bins[(r + 2 * g + b) >> 5] += w;
    if (r > g + 9 && g > b && b > r * 0.38 && r > 60) {
      skin += w;
      const x = ((i / 4) % width) / width,
        y = i / pixels.length;
      if (x > 0.37 && x < 0.63 && y > 0.12 && y < 0.42) face += w;
    }
    if (b > r + 14 || g > r + 10) sky += w;
    if (r > g * 1.45 && r > b * 2.1 && r > 90) food += w;
    const prev = i - 4 * width;
    if (prev >= 0 && pixels[prev + 3] && (!mask || mask[prev / 4]) && Math.abs(g - pixels[prev + 1]) > 2) texture += w;
  });
  const photo = texture > m.count * 0.035 && bins.filter((v) => v > m.count * 0.006).length >= 7;
  if (face > m.count * 0.014 && face > skin * 0.15) return { photo, scene: 1 };
  if (m.median < 0.14 && m.high > 0.32) return { photo, scene: sky > m.count * 0.16 ? 2 : 0 };
  if (m.median < 0.065 && m.high < 0.32 && (sky < m.count * 0.32 || m.high < 0.12)) return { photo, scene: 4 };
  if (sky > m.count * 0.32) return { photo, scene: 2 };
  if (food > m.count * 0.24) return { photo, scene: 3 };
  return { photo, scene: skin > m.count * 0.12 ? 1 : 0 };
}
