import { correctionNumber as number, correctionFields } from './color-correction-schema.js';
import { colorBands, curveChannels, gradeZones } from './color-correction-advanced-types.js';
import type { AdvancedControls, CurvePoint, HslAdjustment, Levels } from './color-correction-advanced-types.js';

function record(value: unknown, keys: readonly string[]): Record<string, unknown> {
  if (!correctionFields(value, keys)) throw new TypeError('Invalid correction fields.');
  return value;
}

function curve(value: unknown): CurvePoint[] {
  if (!Array.isArray(value) || value.length < 2 || value.length > 32) throw new RangeError('Invalid correction curve.');
  const points = Array.from(value, (item: unknown) => {
    const point = record(item, ['x', 'y']);
    return { x: number(point.x, 0, 1), y: number(point.y, 0, 1) };
  });
  if (points[0].x !== 0 || points[points.length - 1].x !== 1) throw new RangeError('Invalid correction curve.');
  if (points.some((point, i) => i > 0 && point.x <= points[i - 1].x)) throw new RangeError('Invalid correction curve.');
  return points;
}

function levels(value: unknown): Levels {
  const item = record(value, ['inputBlack', 'inputWhite', 'gamma', 'outputBlack', 'outputWhite']);
  const result = {
    inputBlack: number(item.inputBlack, 0, 1),
    inputWhite: number(item.inputWhite, 0, 1),
    gamma: number(item.gamma, 0.1, 10),
    outputBlack: number(item.outputBlack, 0, 1),
    outputWhite: number(item.outputWhite, 0, 1),
  };
  if (result.inputWhite <= result.inputBlack || result.outputWhite < result.outputBlack)
    throw new RangeError('Invalid levels interval.');
  return result;
}

function hsl(value: unknown, wheel: boolean): HslAdjustment {
  const item = record(value, ['hue', 'saturation', 'luminance']);
  return {
    hue: number(item.hue, wheel ? 0 : -180, wheel ? 360 : 180),
    saturation: number(item.saturation, wheel ? 0 : -100, 100),
    luminance: number(item.luminance, -100, 100),
  };
}

function mapFields<K extends string, T>(value: unknown, keys: readonly K[], parse: (item: unknown) => T): Record<K, T> {
  const fields = record(value, keys);
  const result = {} as Record<K, T>;
  for (const key of keys) result[key] = parse(fields[key]);
  return result;
}

export function validateAdvancedControls(value: unknown): AdvancedControls {
  const keys = ['curves', 'levels', 'mixer', 'grading', 'balance', 'blending'];
  const styled = Object.hasOwn(value ?? {}, 'photo');
  if (styled) keys.push('photo');
  const item = record(value, keys);
  let photo;
  if (styled) {
    const p = record(item.photo, ['mode', 'amount', 'scene']);
    if (!Number.isInteger(p.mode) || !Number.isInteger(p.scene)) throw new RangeError('Invalid correction value.');
    photo = { mode: number(p.mode, 0, 4), amount: number(p.amount, 0, 1), scene: number(p.scene, 0, 4) };
  }
  return {
    ...(photo ? { photo } : {}),
    curves: mapFields(item.curves, curveChannels, curve),
    levels: levels(item.levels),
    mixer: mapFields(item.mixer, colorBands, (entry) => hsl(entry, false)),
    grading: mapFields(item.grading, gradeZones, (entry) => hsl(entry, true)),
    balance: number(item.balance, -100, 100),
    blending: number(item.blending, 0, 100),
  };
}
