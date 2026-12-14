import { correctionKeys, type CorrectionKey, type CorrectionValues } from './color-correction-schema.js';

export const autoLimits = {
  exposure: [-0.8, 0.8],
  brightness: [-9, 16],
  contrast: [0, 32],
  highlights: [-18, 0],
  shadows: [0, 12],
  whites: [-55, 20],
  blacks: [-20, 36],
  temperature: [-45, 45],
  tint: [-40, 40],
  saturation: [-32, 30],
  vibrance: [0, 5],
} as const satisfies Record<CorrectionKey, readonly [number, number]>;

export function admitAutoValues(values: CorrectionValues, locked: ReadonlySet<CorrectionKey>) {
  return correctionKeys.every((key) => {
    if (locked.has(key)) return true;
    const value = values[key];
    const [low, high] = autoLimits[key];
    if (!Number.isFinite(value) || value < low || value > high) return false;
    if (key === 'vibrance') return value === 0 || value === autoLimits.vibrance[1];
    return Number.isInteger(value * (key === 'exposure' ? 10 : 1));
  });
}
