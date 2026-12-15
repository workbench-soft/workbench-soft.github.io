import type { LiquifyBrush } from '../engine/liquify-stroke.js';

export const defaultLiquifyBrush = { mode: 'push', size: 64, strength: 0.5, feather: 0.75 } satisfies LiquifyBrush;

export function normalizeLiquifyBrush(next: LiquifyBrush): LiquifyBrush | null {
  if (!['push', 'pucker', 'bloat', 'reconstruct'].includes(next.mode)) return null;
  if (![next.size, next.strength, next.feather].every(Number.isFinite)) return null;
  const unit = (value: number) => Math.max(0, Math.min(1, value));
  return {
    mode: next.mode,
    size: Math.max(1, Math.min(1024, next.size)),
    strength: unit(next.strength),
    feather: unit(next.feather),
  };
}
