import { tunePhoto } from './color-correction-photo-tuning.js';
import type { CorrectionKey } from './color-correction-schema.js';
import { clamp } from './color-correction-space.js';
import type { ColorScopeInput } from './color-correction-scope-types.js';
import type { AdvancedCorrectionSettings } from './color-correction-advanced-types.js';
import type { CorrectionMetrics } from './color-correction-measure.js';
import { visitCorrectionSample } from './color-correction-sample.js';
import { renderColorCorrection } from './color-correction-raster.js';

import { classify } from './color-correction-photo-scene.js';
function score(source: ColorScopeInput, output: Uint8ClampedArray, scene: number, mode: number) {
  let sum = 0,
    squares = 0,
    color = 0,
    edges = 0,
    clip = 0,
    count = 0;
  const { pixels, mask, width } = source;
  visitCorrectionSample(pixels, mask, (i, w) => {
    const r = output[i],
      g = output[i + 1],
      b = output[i + 2];
    const light = (r + 2 * g + b) / 1020;
    sum += light * w;
    squares += light * light * w;
    count += w;
    color += ((Math.max(r, g, b) - Math.min(r, g, b)) * w) / 255;
    const prev = i - width * 4;
    if (prev >= 0 && pixels[prev + 3] && (!mask || mask[prev / 4]))
      edges += Math.min(0.12, Math.abs(g - output[i - width * 4 + 1]) / 255) * w;
    for (let c = i; c < i + 3; c++)
      if ((output[c] <= 2 && pixels[c] > 2) || (output[c] >= 253 && pixels[c] < 253)) clip += w;
  });
  const mean = sum / count;
  const contrast = Math.sqrt(Math.max(0, squares / count - mean * mean));
  const brightness = scene === 4 ? 0.29 : scene === 1 ? 0.55 : 0.5;
  const chroma = mode === 2 ? 0.32 : scene === 1 ? 0.14 : 0.21;
  return (
    Math.abs(mean - brightness) +
    Math.abs(contrast - (mode === 4 ? 0.2 : 0.245)) +
    0.45 * Math.abs(color / count - chroma) +
    (2 * clip) / count -
    ((scene === 4 ? -0.45 : 0.55) * edges) / count
  );
}

export function choosePhotoStyle(
  source: ColorScopeInput,
  settings: AdvancedCorrectionSettings,
  m: CorrectionMetrics,
  mode: number,
  locked: ReadonlySet<CorrectionKey>,
) {
  const { photo, scene } = classify(source, m);
  if (m.count < 64 || (!photo && mode === 1) || m.high - m.low < 0.02) return;
  const limit = [0.34, 0.78, 1, 0.92, 1][mode];
  let best = Infinity,
    choice;
  const base = settings.values.saturation;
  const target = [0.14, 0.185, 0.25, 0.1, 0.18][mode];
  const shift = clamp((target - m.meanChroma) * 110, -25, scene === 1 ? 8 : 24);
  for (const fraction of [0.45, 0.72, 1]) {
    const candidate = { mode, scene, amount: Math.round(limit * fraction * 100) / 100 };
    const saturation =
      locked.has('saturation') || m.meanChroma < 0.008
        ? base
        : Math.round(clamp(base + shift * candidate.amount, -32, 30));
    const recipe = {
      ...settings,
      values: tunePhoto(settings.values, m, locked, scene, candidate.amount, saturation),
      advanced: { ...settings.advanced, photo: candidate },
    };
    const pixels = renderColorCorrection(source.pixels, recipe, source.mask, undefined, source.width);
    const cost = score(source, pixels, scene, mode) + 0.012 * (1 - fraction);
    if (cost < best) {
      best = cost;
      choice = { photo: candidate, values: recipe.values };
    }
  }
  return choice;
}
