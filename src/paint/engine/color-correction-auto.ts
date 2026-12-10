import { correctionKeys, defaultCorrection, validateCorrection } from './color-correction-schema.js';
import type { CorrectionKey, CorrectionSettings } from './color-correction-schema.js';
import { measureColorCorrection } from './color-correction-measure.js';
import { autoWhiteBalance, guardAutoBalance } from './color-correction-auto-balance.js';
import { autoVibrance } from './color-correction-auto-vibrance.js';
import { autoLimits } from './color-correction-auto-limits.js';
import { clamp } from './color-correction-space.js';

export type AutoReason =
  | 'insufficient-data'
  | 'preserve-low-key'
  | 'exposure'
  | 'shadow-detail'
  | 'highlight-headroom'
  | 'white-balance'
  | 'subtle-vibrance'
  | 'already-balanced';

export function proposeAutoCorrection(
  source: Uint8ClampedArray,
  previous: CorrectionSettings = defaultCorrection(),
  locked: ReadonlySet<CorrectionKey> = new Set(),
  mask?: Uint8Array | Uint8ClampedArray,
) {
  const before = validateCorrection(previous);
  const metrics = measureColorCorrection(source, mask);
  const proposed = defaultCorrection();
  proposed.strength = before.strength;
  const reasons: AutoReason[] = [];
  if (metrics.count < 64 || metrics.high - metrics.low < 0.055) reasons.push('insufficient-data');
  else {
    const lowKey = metrics.median < 0.085 && metrics.high < 0.3;
    const recoverableLowKey =
      lowKey &&
      metrics.high - metrics.median >= 0.18 &&
      metrics.nearWhite - metrics.high >= 0.1 &&
      Math.max(metrics.peak99, metrics.peakUnclipped) <= 0.8;
    if (lowKey && !recoverableLowKey) reasons.push('preserve-low-key');
    else {
      const preserveHighKey = metrics.low >= 0.3 && metrics.median - metrics.low <= 0.12 && metrics.nearWhite <= 0.975;
      if (!locked.has('exposure') && !preserveHighKey) {
        const [min, max] = autoLimits.exposure;
        const desired = clamp(
          0.3 * Math.log2(0.22 / Math.max(0.03, metrics.median)),
          min,
          recoverableLowKey ? 0.3 : max,
        );
        const exposure = Math.round(desired * 10) / 10;
        // Round the gain down to the displayed EV step and leave room for other tonal/color controls.
        const peak = Math.max(0.001, metrics.peak99, metrics.peakUnclipped);
        const headroom = Math.max(0, Math.floor(10 * Math.log2(0.97 / peak)) / 10);
        proposed.values.exposure = Math.min(exposure, headroom);
        if (exposure > headroom) reasons.push('highlight-headroom');
        if (Math.abs(proposed.values.exposure) >= 0.1) reasons.push('exposure');
      }
      const exposureLimited = proposed.values.exposure === 0 && reasons.includes('highlight-headroom');
      const backlit = exposureLimited && metrics.high - metrics.median >= 0.35;
      const dimMidtones = !exposureLimited && metrics.median > 0.1 && metrics.median < 0.2;
      // A zero shadow percentile signals an existing black point worth preserving.
      if (!locked.has('shadows') && metrics.low > 0 && metrics.low < 0.055 && (dimMidtones || backlit)) {
        proposed.values.shadows = Math.round(clamp((0.055 - metrics.low) * 210, ...autoLimits.shadows));
        if (proposed.values.shadows) reasons.push('shadow-detail');
      }
      if (!locked.has('highlights') && metrics.nearWhite > 0.975 && metrics.high > 0.8) {
        proposed.values.highlights = -Math.round(
          clamp((metrics.nearWhite - 0.975) * 450 + 6, 0, -autoLimits.highlights[0]),
        );
        if (!reasons.includes('highlight-headroom')) reasons.push('highlight-headroom');
      }
    }
    if (metrics.neutralCount > Math.max(24, metrics.count * 0.12)) {
      const balance = autoWhiteBalance(metrics, proposed.values, locked);
      if ((balance.temperature || balance.tint) && [...locked].some((key) => before.values[key] !== 0)) {
        const renderValues = { ...proposed.values };
        for (const key of locked) renderValues[key] = before.values[key];
        Object.assign(balance, guardAutoBalance(source, mask, renderValues, balance));
      }
      Object.assign(proposed.values, balance);
      if (balance.temperature || balance.tint) reasons.push('white-balance');
    }
    if (
      !locked.has('vibrance') &&
      !reasons.includes('white-balance') &&
      metrics.neutralCount < metrics.count * 0.5 &&
      metrics.meanChroma > 0.025 &&
      metrics.meanChroma < 0.13 &&
      metrics.high - metrics.low > 0.15
    ) {
      const renderValues = { ...proposed.values };
      for (const key of locked) renderValues[key] = before.values[key];
      proposed.values.vibrance = autoVibrance(source, mask, renderValues);
      if (proposed.values.vibrance) reasons.push('subtle-vibrance');
    }
  }
  for (const key of correctionKeys) if (locked.has(key)) proposed.values[key] = before.values[key];
  if (!reasons.length) reasons.push('already-balanced');
  return { proposed, before, metrics, reasons };
}
