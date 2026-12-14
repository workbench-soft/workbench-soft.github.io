import type { CorrectionMetrics } from './color-correction-measure.js';
import type { CorrectionKey, CorrectionValues } from './color-correction-schema.js';
import { autoLimits } from './color-correction-auto-limits.js';
import { clamp } from './color-correction-space.js';
import { photoKeys } from './color-correction-auto-photo.js';
import type { AutoReason } from './color-correction-auto.js';

export function tunePhoto(
  base: CorrectionValues,
  m: CorrectionMetrics,
  locked: ReadonlySet<CorrectionKey>,
  scene: number,
  amount: number,
  saturation: number,
) {
  const v = { ...base };
  function set(key: CorrectionKey, value: number) {
    if (locked.has(key)) return;
    const step = key === 'exposure' ? 10 : 1;
    v[key] = Math.round(clamp(value, autoLimits[key][0], autoLimits[key][1]) * step) / step;
  }
  set('saturation', saturation);
  if (scene === 4 || m.low > 0.3 || m.high - m.low < 0.055) return v;
  const backlit = m.median < 0.14 && m.high > 0.32;
  const lift = clamp((0.18 - m.median) / 0.15, 0, 1);
  const weight = Math.sqrt(amount);
  const span = m.high - m.low;
  if (scene !== 1 && m.neutralCount > m.count * 0.08) {
    const { neutralRed: r, neutralGreen: g, neutralBlue: b } = m;
    const temp = ((b - r) * weight * 160) / Math.max(0.1, r + b);
    const tint = (((r + b) / 2 - g) * weight * 240) / Math.max(0.1, r + b);
    if (!v.temperature && Math.abs(temp) >= 2) set('temperature', clamp(temp, -10, 10));
    if (!v.tint && Math.abs(tint) >= 2) set('tint', clamp(tint, -8, 8));
  }
  // Raise subject midtones while reserving highlight headroom and a black anchor.
  if (backlit && !v.exposure) set('exposure', weight * lift * 0.32);
  const mid = m.median * 2 ** v.exposure;
  const brightness = clamp((0.2 - mid) * 70, -5, 10) * weight;
  const contrast = clamp((0.95 - span) * 19, 3, 16) * weight;
  if (!v.contrast) set('contrast', contrast);
  if (!v.brightness) set('brightness', brightness);
  set('shadows', Math.max(v.shadows, weight * lift * 13));
  const headroom = m.nearWhite * 2 ** v.exposure;
  if (headroom > 0.74) set('highlights', Math.min(v.highlights, -weight * (headroom - 0.74) * 50));
  if (!v.whites) set('whites', weight * clamp((0.86 - headroom) * 75, -40, 16));
  // Cancel additive offsets at the black point in the linear tone operator.
  const floor = v.brightness * 0.0018 + v.shadows * 0.0015 - v.contrast * 0.00126;
  if (!v.blacks) set('blacks', -(floor + Math.min(0.004, m.low * 0.15)) / 0.0009);
  if (m.meanChroma > 0.008 && m.meanChroma < 0.16 && saturation >= 0 && amount > 0.3) set('vibrance', 5);
  return v;
}

export function photoReasons(v: CorrectionValues, locked: ReadonlySet<CorrectionKey>) {
  const reasons: AutoReason[] = [];
  const changed = (key: CorrectionKey) => !locked.has(key) && v[key] !== 0;
  if (changed('exposure')) reasons.push('exposure');
  if (changed('shadows')) reasons.push('shadow-detail');
  if (changed('highlights')) reasons.push('highlight-headroom');
  if (changed('temperature') || changed('tint')) reasons.push('white-balance');
  if (changed('vibrance')) reasons.push('subtle-vibrance');
  reasons.push(...photoKeys.filter(changed));
  if (!reasons.length) reasons.push('photoStyle');
  return reasons;
}
