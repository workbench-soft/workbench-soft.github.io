import { plainCorrectionObject } from '../engine/color-correction-schema';
import type { AutoReason } from '../engine/color-correction-auto';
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
    if (
      before.strength !== proposed.strength ||
      JSON.stringify(before.advanced) !== JSON.stringify(proposed.advanced) ||
      work.locked.some((key) => before.values[key] !== proposed.values[key]) ||
      !admitAutoValues(proposed.values, new Set(work.locked))
    )
      return null;
    const reasons: AutoReason[] = [];
    for (const candidate of value.reasons as unknown[]) {
      const reason = autoReasons.find((item) => item === candidate);
      if (!reason || reasons.includes(reason)) return null;
      reasons.push(reason);
    }
    return { proposed, reasons, changes: detailedCorrectionChanges(before, proposed) };
  } catch {
    return null;
  }
}
