import assert from 'node:assert/strict';
import { DRAW_TIME_OPTIONS, LANGS, ROUND_OPTIONS, type Settings } from '../src/shared/protocol.ts';
import { isColor, sanitizeActions } from '../src/shared/canvas.ts';

export function fields(value: unknown, required: string[], optional: string[] = []) {
  assert.ok(value && typeof value === 'object' && !Array.isArray(value));
  const record = value as Record<string, unknown>;
  assert.ok(
    required.every((key) => Object.hasOwn(record, key)),
    'Missing protocol field',
  );
  assert.ok(
    Object.keys(record).every((key) => [...required, ...optional].includes(key)),
    'Unknown protocol field',
  );
  return record;
}
export function text(value: unknown, max: number) {
  assert.ok(typeof value === 'string' && value.length <= max);
}
export function integer(value: unknown, max: number) {
  assert.ok(Number.isInteger(value) && Number(value) >= 0 && Number(value) <= max);
}
export function settings(value: unknown) {
  const shape = fields(
    value,
    [],
    ['mode', 'rounds', 'drawTime', 'wordLang', 'hints', 'customWords', 'customOnly', 'speed', 'kids'],
  );
  assert.ok(Object.keys(shape).length > 0);
  for (const [key, item] of Object.entries(shape)) {
    if (key === 'mode') assert.ok(['guess', 'telephone', 'duel'].includes(String(item)));
    else if (key === 'speed') assert.ok(['fast', 'normal', 'slow'].includes(String(item)));
    else if (key === 'wordLang') assert.ok(LANGS.includes(item as Settings['wordLang']));
    else if (key === 'rounds') assert.ok(ROUND_OPTIONS.includes(Number(item)) && typeof item === 'number');
    else if (key === 'drawTime') assert.ok(DRAW_TIME_OPTIONS.includes(Number(item)) && typeof item === 'number');
    else if (key === 'customWords') text(item, 5000);
    else assert.equal(typeof item, 'boolean');
  }
}
export function drawing(value: unknown) {
  assert.ok(Array.isArray(value) && value.length <= 3000);
  for (const item of value) {
    assert.ok(item && typeof item === 'object');
    const keys = { s: ['k', 'id', 'c', 'w', 'p'], p: ['k', 'id', 'p'], f: ['k', 'x', 'y', 'c'], u: ['k'], x: ['k'] };
    assert.ok(Object.hasOwn(keys, item.k));
    fields(item, keys[item.k as keyof typeof keys], item.k === 's' ? ['e'] : []);
    if ('id' in item) integer(item.id, Number.MAX_SAFE_INTEGER);
    if ('c' in item) assert.ok(isColor(item.c));
    if ('w' in item) assert.ok(typeof item.w === 'number' && item.w >= 2 && item.w <= 60);
    if ('e' in item) assert.equal(item.e, 1);
    if ('p' in item) assert.ok(Array.isArray(item.p) && item.p.length % 2 === 0 && item.p.every(Number.isFinite));
    if ('x' in item) assert.ok(Number.isFinite(item.x) && Number.isFinite(item.y));
  }
}
export function actions(value: unknown) {
  assert.ok(sanitizeActions(value) !== null);
}
