import { plainCorrectionObject } from '../engine/color-correction-schema';
import type { AutoReason } from '../engine/color-correction-auto';
import { photoKeys } from '../engine/color-correction-auto-photo';
import { admitAutoValues } from '../engine/color-correction-auto-limits';
import { upgradeCorrection } from '../engine/color-correction-recipe';
import { detailedCorrectionChanges } from '../engine/color-correction-detailed-changes';
import type { AutoResult, AutoWork } from './color-correction-auto-job';

const autoReasons: readonly AutoReason[] = [
  'insufficient-data',
  'preserve-low-key',
  'exposure',
  'shadow-detail',
  'highlight-headroom',
  'white-balance',
  'subtle-vibrance',
  ...photoKeys,
  'photoStyle',
  'already-balanced',
];

// A worker is an asynchronous boundary, not a second owner of the draft.
// Derive the displayed changes from validated settings instead of trusting
// its returned summary. Invalid replies use the same bounded CPU fallback.
export function admitAutoReply(work: AutoWork, value: unknown): AutoResult | null {
  if (
    !plainCorrectionObject(value) ||
    !plainCorrectionObject(value.proposed) ||
    value.proposed.version !== 2 ||
    !Array.isArray(value.reasons) ||
    !value.reasons.length ||
    value.reasons.length > autoReasons.length
  )
    return null;
  try {
    const before = upgradeCorrection(work.settings);
    const proposed = upgradeCorrection(value.proposed);
    const locked = new Set(work.locked);
    if (work.mode !== undefined) {
      const style = proposed.advanced.photo;
      if (style && style.mode !== work.mode) return null;
      if (style) before.advanced.photo = style;
      else delete before.advanced.photo;
    }
    if (
      before.strength !== proposed.strength ||
      JSON.stringify(before.advanced) !== JSON.stringify(proposed.advanced) ||
      work.locked.some((key) => before.values[key] !== proposed.values[key]) ||
      !admitAutoValues(proposed.values, locked)
    )
      return null;
    const reasons: AutoReason[] = [];
    for (const candidate of value.reasons as unknown[]) {
      const reason = autoReasons.find((item) => item === candidate);
      if (!reason || reasons.includes(reason)) return null;
      reasons.push(reason);
    }
    const { exposure, shadows, highlights, temperature, tint, vibrance } = proposed.values;
    const exposureChanged = !locked.has('exposure') && Math.abs(exposure) >= 0.1;
    const shadowChanged = !locked.has('shadows') && shadows > 0;
    const highlightChanged = !locked.has('highlights') && highlights < 0;
    const whiteBalanceChanged =
      (!locked.has('temperature') && Math.abs(temperature) >= 2) || (!locked.has('tint') && Math.abs(tint) >= 2);
    const vibranceChanged = !locked.has('vibrance') && vibrance > 0;
    if (
      photoKeys.some((key) => reasons.includes(key) !== (!locked.has(key) && proposed.values[key] !== 0)) ||
      reasons.includes('exposure') !== exposureChanged ||
      reasons.includes('shadow-detail') !== shadowChanged ||
      reasons.includes('white-balance') !== whiteBalanceChanged ||
      reasons.includes('subtle-vibrance') !== vibranceChanged ||
      (highlightChanged && !reasons.includes('highlight-headroom')) ||
      (locked.has('exposure') && !highlightChanged && reasons.includes('highlight-headroom'))
    )
      return null;
    return { proposed, reasons, changes: detailedCorrectionChanges(work.settings, proposed) };
  } catch {
    return null;
  }
}
