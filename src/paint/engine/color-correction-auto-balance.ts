import { agreedCast } from './color-correction-cast.js';
import { autoLimits } from './color-correction-auto-limits.js';
import { preservesSampledBoundaries } from './color-correction-auto-boundaries.js';
import type { CorrectionMetrics } from './color-correction-measure.js';
import type { CorrectionKey, CorrectionValues } from './color-correction-schema.js';
import { clamp, srgbToLinear } from './color-correction-space.js';

// Solve a partial neutralizing gain in the existing manual renderer's units.
const neutralization = 0.65;
const temperatureUnit = 0.0015;
const tintUnit = 0.0012;

function limitedBalance(metrics: CorrectionMetrics, values: CorrectionValues, temperature: number, tint: number) {
  const t = temperature * temperatureUnit;
  const k = tint * tintUnit;
  // Bound positive contributions independently so rounding or dropping a tiny
  // opposite adjustment cannot remove a cancellation and increase a channel.
  const increments = [Math.max(0, t) + Math.max(0, -k * 0.3), Math.max(0, k), Math.max(0, -t) + Math.max(0, -k * 0.3)];
  let scale = 1;
  for (const [channel, increment] of increments.entries()) {
    if (!increment) continue;
    // Exposure and a conservative upper bound on the automatic shadow lift.
    const peak = metrics.peakUnclippedRgb[channel] * 2 ** values.exposure + values.shadows * 0.0015;
    if (peak > 0) scale = Math.min(scale, Math.max(0, (srgbToLinear[254] / peak - 1) / increment));
  }
  const displayed = (value: number) => {
    const rounded = Math.trunc(value * scale);
    return Math.abs(rounded) >= 2 ? rounded : 0;
  };
  return { temperature: displayed(temperature), tint: displayed(tint) };
}

export function autoWhiteBalance(
  metrics: CorrectionMetrics,
  values: CorrectionValues,
  locked: ReadonlySet<CorrectionKey>,
) {
  const { neutralRed: red, neutralGreen: green, neutralBlue: blue, neutralCount, castEvidence } = metrics;
  const middle = (red + blue) / 2;
  const { warm, cool, green: greenWeight, magenta } = castEvidence;
  const temperatureCast = agreedCast(red - blue, warm, cool, neutralCount);
  const tintCast = agreedCast(green - middle, greenWeight, magenta, neutralCount);
  const temperatureGain = (-neutralization * temperatureCast) / Math.max(1e-9, temperatureUnit * (red + blue));
  const tintGain = (-neutralization * tintCast) / Math.max(1e-9, tintUnit * (green + 0.3 * middle));
  const temperature = locked.has('temperature') ? 0 : Math.round(clamp(temperatureGain, ...autoLimits.temperature));
  const tint = locked.has('tint') ? 0 : Math.round(clamp(tintGain, ...autoLimits.tint));
  return limitedBalance(metrics, values, temperature, tint);
}

// Preserve locked basic adjustments without adding clipping at either RGB boundary.
export function guardAutoBalance(
  source: Uint8ClampedArray,
  mask: Uint8Array | Uint8ClampedArray | undefined,
  values: CorrectionValues,
  balance: Pick<CorrectionValues, 'temperature' | 'tint'>,
) {
  for (const scale of [1, 0.5, 0.25]) {
    const displayed = (value: number) => {
      const rounded = Math.trunc(value * scale);
      return Math.abs(rounded) >= 2 ? rounded : 0;
    };
    const temperature = displayed(balance.temperature);
    const tint = displayed(balance.tint);
    if (!temperature && !tint) break;
    const candidate = { ...values, temperature: temperature || values.temperature, tint: tint || values.tint };
    if (preservesSampledBoundaries(source, mask, values, candidate)) return { temperature, tint };
  }
  return { temperature: 0, tint: 0 };
}
