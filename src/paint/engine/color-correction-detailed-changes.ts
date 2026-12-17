import { correctionKeys } from './color-correction-schema.js';
import { colorBands, curveChannels, gradeZones } from './color-correction-advanced-types.js';
import type { CorrectionRecipe, CurvePoint } from './color-correction-advanced-types.js';
import { upgradeCorrection } from './color-correction-recipe.js';

type NumericChange = { kind: 'number'; key: string; from: number; to: number; delta: number };
type CurveChange = { kind: 'curve'; key: string; from: CurvePoint[]; to: CurvePoint[] };
export type DetailedCorrectionChange = NumericChange | CurveChange;

// A complete ordered comparison. Curves retain their actual before/after points.
export function detailedCorrectionChanges(previous: CorrectionRecipe, next: CorrectionRecipe) {
  const before = upgradeCorrection(previous);
  const after = upgradeCorrection(next);
  const changes: DetailedCorrectionChange[] = [];
  const add = (key: string, from: number, to: number) => {
    if (from !== to) changes.push({ kind: 'number', key, from, to, delta: to - from });
  };
  add('strength', before.strength, after.strength);
  for (const key of correctionKeys) add(key, before.values[key], after.values[key]);
  const a = before.advanced,
    b = after.advanced;
  add('photoStyle', (a.photo?.mode ?? -1) + 1, (b.photo?.mode ?? -1) + 1);
  add('photoEffect', Math.round((a.photo?.amount ?? 0) * 100), Math.round((b.photo?.amount ?? 0) * 100));
  add('photoScene', (a.photo?.scene ?? -1) + 1, (b.photo?.scene ?? -1) + 1);
  for (const key of ['inputBlack', 'inputWhite', 'gamma', 'outputBlack', 'outputWhite'] as const)
    add('levels.' + key, a.levels[key], b.levels[key]);
  for (const channel of curveChannels) {
    const from = a.curves[channel],
      to = b.curves[channel];
    if (from.length !== to.length || from.some((point, i) => point.x !== to[i].x || point.y !== to[i].y))
      changes.push({ kind: 'curve', key: 'curves.' + channel, from, to });
  }
  for (const key of ['hue', 'saturation', 'luminance'] as const) {
    for (const band of colorBands) add('mixer.' + band + '.' + key, a.mixer[band][key], b.mixer[band][key]);
    for (const zone of gradeZones) add('grading.' + zone + '.' + key, a.grading[zone][key], b.grading[zone][key]);
  }
  add('balance', a.balance, b.balance);
  add('blending', a.blending, b.blending);
  return changes;
}
