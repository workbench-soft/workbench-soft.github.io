import { autoLimits } from './color-correction-auto-limits.js';
import { preservesSampledBoundaries } from './color-correction-auto-boundaries.js';
import type { CorrectionMetrics } from './color-correction-measure.js';
import type { CorrectionKey, CorrectionValues } from './color-correction-schema.js';
import { clamp } from './color-correction-space.js';

export function autoExposure(metrics: CorrectionMetrics, recoverableLowKey: boolean) {
  const [min, max] = autoLimits.exposure;
  const desired = clamp(0.3 * Math.log2(0.22 / Math.max(0.03, metrics.median)), min, recoverableLowKey ? 0.3 : max);
  const requested = Math.round(desired * 10) / 10;
  // Round the gain down to the displayed EV step and leave room for other tonal/color controls.
  const peak = Math.max(0.001, metrics.peak99, metrics.peakUnclipped);
  const headroom = Math.max(0, Math.floor(10 * Math.log2(0.97 / peak)) / 10);
  return { exposure: Math.min(requested, headroom), limited: requested > headroom };
}

export function guardLockedExposure(
  source: Uint8ClampedArray,
  mask: Uint8Array | Uint8ClampedArray | undefined,
  values: CorrectionValues,
  previous: CorrectionValues,
  locked: ReadonlySet<CorrectionKey>,
) {
  if (values.exposure <= 0 || locked.has('exposure') || ![...locked].some((key) => previous[key] !== 0))
    return values.exposure;
  const baseline = { ...values, exposure: 0 };
  for (const key of locked) baseline[key] = previous[key];
  const steps = Math.round(values.exposure * 10);
  for (const scale of [1, 0.5, 0.25]) {
    const exposure = Math.floor(steps * scale) / 10;
    if (!exposure) break;
    if (preservesSampledBoundaries(source, mask, baseline, { ...baseline, exposure })) return exposure;
  }
  return 0;
}
