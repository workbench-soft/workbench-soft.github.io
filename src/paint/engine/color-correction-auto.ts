import { correctionKeys, defaultCorrection, validateCorrection } from './color-correction-schema.js';
import type { CorrectionKey, CorrectionSettings } from './color-correction-schema.js';
import { measureColorCorrection } from './color-correction-measure.js';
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
      const desired = clamp(0.3 * Math.log2(0.22 / Math.max(0.03, metrics.median)), -0.8, 0.8);
      proposed.values.exposure = Math.round(desired * 10) / 10;
      if (Math.abs(proposed.values.exposure) >= 0.1) reasons.push('exposure');
      if (metrics.low < 0.055 && metrics.median > 0.1) {
        proposed.values.shadows = Math.round(clamp((0.055 - metrics.low) * 210, 0, 12));
        if (proposed.values.shadows) reasons.push('shadow-detail');
      }
      if (metrics.nearWhite > 0.975 && metrics.high > 0.8) {
        proposed.values.highlights = -Math.round(clamp((metrics.nearWhite - 0.975) * 450 + 6, 0, 18));
        reasons.push('highlight-headroom');
      }
    }
    if (metrics.neutralCount > Math.max(24, metrics.count * 0.12)) {
      const difference = metrics.neutralRed - metrics.neutralBlue;
      const tint = metrics.neutralGreen - (metrics.neutralRed + metrics.neutralBlue) / 2;
      proposed.values.temperature = Math.round(clamp(-difference * 130, -14, 14));
      proposed.values.tint = Math.round(clamp(-tint * 110, -12, 12));
      if (Math.abs(proposed.values.temperature) >= 2 || Math.abs(proposed.values.tint) >= 2)
        reasons.push('white-balance');
      else proposed.values.temperature = proposed.values.tint = 0;
    }
    if (metrics.meanChroma > 0.025 && metrics.meanChroma < 0.13 && metrics.high - metrics.low > 0.15) {
      proposed.values.vibrance = 5;
      reasons.push('subtle-vibrance');
    }
  }
  for (const key of correctionKeys) if (locked.has(key)) proposed.values[key] = before.values[key];
  if (!reasons.length) reasons.push('already-balanced');
  return { proposed, before, metrics, reasons };
}
