import type { CorrectionMetrics } from './color-correction-measure.js';
import type { CorrectionKey, CorrectionValues } from './color-correction-schema.js';
import { preservesSampledBoundaries } from './color-correction-auto-boundaries.js';
import { visitCorrectionSample } from './color-correction-sample.js';
import { clamp } from './color-correction-space.js';
import { autoLimits } from './color-correction-auto-limits.js';

export const toneKeys = ['brightness', 'contrast', 'blacks', 'whites'] as const;

export const photoKeys = [...toneKeys, 'saturation'] as const;

export function refinePhoto(
  source: Uint8ClampedArray,
  mask: Uint8Array | Uint8ClampedArray | undefined,
  values: CorrectionValues,
  locked: ReadonlySet<CorrectionKey>,
  m: CorrectionMetrics,
) {
  const tones = new Float64Array(32);
  let color = 0,
    vivid = 0,
    warm = 0,
    weight = 0;
  visitCorrectionSample(source, mask, (i, w) => {
    const r = source[i],
      g = source[i + 1],
      b = source[i + 2];
    const peak = Math.max(r, g, b);
    tones[(r + 2 * g + b) >> 5] += w;
    const range = peak - Math.min(r, g, b);
    // Discount color noise in deep shadows and near-neutral highlights.
    if (peak < 35 || range < 9) return;
    const saturation = range / peak;
    weight += w;
    color += w * saturation;
    if (saturation > 0.75) vivid += w;
    if (r > g && g > b && saturation < 0.65) warm += w;
  });
  // Preserve flat artwork with a few dominant fills.
  if (tones.filter((count) => count > m.count * 0.01).length < 5) return;
  const average = color / Math.max(1, weight);
  const skin = warm > weight * 0.45;
  const muted = average < 0.38 && vivid < m.count * 0.03;
  const intense = average > 0.77 || vivid > m.count * 0.65;
  const gain = 2 ** values.exposure;
  const span = (m.high - m.low) * gain;
  const middle = m.median * gain;
  const peak = Math.max(m.peak99, m.peakUnclipped) * gain;
  const highKey = m.low >= 0.3 && m.median - m.low <= 0.12;
  const colored = weight > m.count * 0.28;
  if ((m.neutralCount > m.count * 0.7 && (values.temperature || values.tint)) || highKey || (!colored && span > 0.18))
    return;

  const original = { ...values };
  function fit(target: Partial<CorrectionValues>) {
    for (const scale of [1, 0.7, 0.45, 0.25]) {
      const trial = { ...values };
      for (const key of Object.keys(target) as CorrectionKey[]) {
        if (!locked.has(key))
          trial[key] = Math.round(clamp(target[key]! * scale, autoLimits[key][0], autoLimits[key][1]));
      }
      if (preservesSampledBoundaries(source, mask, values, trial)) {
        Object.assign(values, trial);
        return;
      }
    }
  }
  if (colored && intense) fit({ saturation: -10 - (average - 0.72) * 65 });
  if (span < 0.57 && (average < 0.62 || intense) && middle > 0.07 && middle < 0.4) {
    const contrast = clamp((0.65 - span) * 65, 0, skin ? 16 : 32);
    const brightness = clamp((0.225 - middle) * 110, -9, 16);
    // Offset contrast at both ends of the linear renderer around its 18% pivot.
    const floor = 0.00126 * contrast - 0.0018 * brightness - 0.0015 * values.shadows;
    const ceiling = 0.00574 * contrast + 0.0018 * brightness + 0.0015 * values.highlights;
    const anchor = m.low < 0.025 ? 0 : 0.45 * m.low * gain;
    const blacks = clamp(Math.ceil((floor - anchor) / 0.0009), -20, 36);
    const whites = peak > 0.72 ? (0.97 - peak - ceiling) / 0.0009 : 0;
    fit({ contrast, brightness, blacks, whites });
    if (!values.contrast && !locked.has('contrast') && middle < 0.19)
      fit({ brightness: (0.22 - middle) * 100, blacks: -6, whites: -32 });
  }
  if (colored && muted && !values.temperature && !values.tint)
    fit({ saturation: clamp((0.42 - average) * 105, 5, skin ? 9 : 30) });
  // Check every preview pixel for rare channels missed by the initial sample.
  if (source.length > 512 * 512 * 4 || !photoKeys.some((key) => values[key] !== original[key])) return;
  const block = 16384;
  for (let i = 0; i < source.length / 4; i += block) {
    const pixels = source.subarray(i * 4, (i + block) * 4);
    if (!preservesSampledBoundaries(pixels, mask?.subarray(i, i + block), original, values)) {
      Object.assign(values, original);
      return;
    }
  }
}
