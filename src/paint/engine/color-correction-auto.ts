import { correctionKeys, defaultCorrection, validateCorrection } from './color-correction-schema.js';
import type { CorrectionKey, CorrectionSettings } from './color-correction-schema.js';
import { measureColorCorrection } from './color-correction-measure.js';
import { agreedCast } from './color-correction-cast.js';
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
    const preserveLowKey = metrics.median < 0.085 && metrics.high < 0.3;
    if (preserveLowKey) reasons.push('preserve-low-key');
    else {
      if (!locked.has('exposure')) {
        const desired = clamp(0.3 * Math.log2(0.22 / Math.max(0.03, metrics.median)), ...autoLimits.exposure);
        const exposure = Math.round(desired * 10) / 10;
        // Round the gain down to the displayed EV step and leave room for other tonal/color controls.
        const peak = Math.max(0.001, metrics.peak99, metrics.peakUnclipped);
        const headroom = Math.max(0, Math.floor(10 * Math.log2(0.97 / peak)) / 10);
        proposed.values.exposure = Math.min(exposure, headroom);
        if (exposure > headroom) reasons.push('highlight-headroom');
        if (Math.abs(proposed.values.exposure) >= 0.1) reasons.push('exposure');
      }
      // Backlit scenes can need shadow recovery even when bright detail blocks all global gain.
      const backlit = proposed.values.exposure === 0 && reasons.includes('highlight-headroom') && metrics.high >= 0.3;
      if (!locked.has('shadows') && metrics.low < 0.055 && (metrics.median > 0.1 || backlit)) {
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
      const difference = metrics.neutralRed - metrics.neutralBlue;
      const tint = metrics.neutralGreen - (metrics.neutralRed + metrics.neutralBlue) / 2;
      const { warm, cool, green, magenta } = metrics.castEvidence;
      if (!locked.has('temperature')) {
        const agreed = agreedCast(difference, warm, cool, metrics.neutralCount);
        proposed.values.temperature = Math.round(clamp(-agreed * 130, ...autoLimits.temperature)) || 0;
      }
      if (!locked.has('tint')) {
        const agreed = agreedCast(tint, green, magenta, metrics.neutralCount);
        proposed.values.tint = Math.round(clamp(-agreed * 110, ...autoLimits.tint)) || 0;
      }
      if (Math.abs(proposed.values.temperature) >= 2 || Math.abs(proposed.values.tint) >= 2)
        reasons.push('white-balance');
      else proposed.values.temperature = proposed.values.tint = 0;
    }
    if (
      !locked.has('vibrance') &&
      !reasons.includes('white-balance') &&
      metrics.neutralCount < metrics.count * 0.5 &&
      metrics.meanChroma > 0.025 &&
      metrics.meanChroma < 0.13 &&
      metrics.high - metrics.low > 0.15
    ) {
      proposed.values.vibrance = autoLimits.vibrance[1];
      reasons.push('subtle-vibrance');
    }
  }
  for (const key of correctionKeys) if (locked.has(key)) proposed.values[key] = before.values[key];
  if (!reasons.length) reasons.push('already-balanced');
  return { proposed, before, metrics, reasons };
}
