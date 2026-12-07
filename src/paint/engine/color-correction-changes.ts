import { correctionKeys, validateCorrection } from './color-correction-schema.js';
import type { CorrectionSettings, CorrectionKey } from './color-correction-schema.js';

export function colorCorrectionChanges(previous: CorrectionSettings, next: CorrectionSettings) {
  const before = validateCorrection(previous);
  const after = validateCorrection(next);
  return correctionKeys.flatMap((key) => {
    const from = before.values[key],
      to = after.values[key];
    return from === to ? [] : [{ key, from, to, delta: to - from }];
  });
}

export function correctionValueLabel(key: CorrectionKey, value: number) {
  const rounded = key === 'exposure' && Number.isInteger(value) ? value.toFixed(1) : String(value);
  return (value > 0 ? '+' : '') + rounded + (key === 'exposure' ? ' EV' : '');
}
