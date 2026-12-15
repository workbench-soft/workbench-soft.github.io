import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { admitStrokes, type StrokeAllowance } from './stroke-admission.ts';
import type { SpatialStroke } from './stroke-types.ts';

const beam = { kind: 'beam', width: 10, height: 8 } as const;
const allowance = (count = 240, materialUnits = 1e9): StrokeAllowance => ({ profile: beam, count, materialUnits });
const stock = (count?: number, units?: number) => new Map([['beam', allowance(count, units)]]);
const line = (length = 100, profile = 'beam'): SpatialStroke => ({
  version: 1,
  profile,
  nodes: [
    { x: 0, y: 0, z: 0, roll: 0 },
    { x: length, y: 0, z: 0, roll: 0 },
  ],
});

const repeat = (n: number, stroke: SpatialStroke) => Array.from({ length: n }, () => stroke);

describe('spatial stroke admission', () => {
  it('charges a rounded length exactly once in integer sixteenths per stroke', () => {
    const result = admitStrokes(238, [line(10.01), line(10.01)], stock(2, 322));
    assert.ok(result.ok);
    assert.deepEqual(result.usage.profiles.get('beam'), { count: 2, materialUnits: 322 });
    assert.equal(result.usage.nodes, 4);
    assert.equal(result.usage.segments, 2);
    assert.deepEqual(admitStrokes(238, [line(10.01), line(10.01)], stock(2, 321)), {
      ok: false,
      reason: 'material',
      index: 1,
    });
  });

  it('rejects unknown profiles and exhausted stock without spending another profile', () => {
    const allowed = new Map([
      ['beam', allowance(1, 1600)],
      ['other', allowance(1, 1600)],
    ]);
    assert.ok(admitStrokes(0, [line(), line(100, 'other')], allowed).ok);
    assert.deepEqual(admitStrokes(0, [line(), line()], allowed), { ok: false, reason: 'count', index: 1 });
    assert.deepEqual(admitStrokes(0, [line(100, 'missing')], allowed), {
      ok: false,
      reason: 'unauthorized-profile',
      index: 0,
    });
    assert.equal(allowed.get('beam')?.materialUnits, 1600);
  });

  it('recalculates replacements and deletions without mutating the input', () => {
    const strokes = [line(100), line(100)];
    const before = JSON.stringify(strokes);
    const allowed = stock(2, 3200);
    assert.ok(admitStrokes(0, strokes, allowed).ok);
    assert.ok(!admitStrokes(0, [line(110), strokes[1]], allowed).ok);
    assert.ok(admitStrokes(0, [line(200)], allowed).ok);
    assert.ok(admitStrokes(0, strokes, allowed).ok);
    assert.equal(JSON.stringify(strokes), before);
  });

  it('enforces part and node limits over the complete blueprint', () => {
    assert.ok(admitStrokes(239, [line()], stock()).ok);
    assert.deepEqual(admitStrokes(240, [line()], stock()), { ok: false, reason: 'parts' });
    const manyNodes = { ...line(), nodes: Array.from({ length: 64 }, (_, x) => ({ x, y: 0, z: 0, roll: 0 })) };
    assert.ok(admitStrokes(0, repeat(8, manyNodes), stock()).ok);
    assert.deepEqual(admitStrokes(0, [...repeat(8, manyNodes), line()], stock()), {
      ok: false,
      reason: 'nodes',
      index: 8,
    });
  });

  it('counts roll subdivisions rather than just input links', () => {
    const twisted = {
      ...line(),
      nodes: Array.from({ length: 64 }, (_, i) => ({ x: i * 100, y: 0, z: 0, roll: (i % 2) * Math.PI })),
    };
    const result = admitStrokes(0, [twisted], stock());
    assert.ok(result.ok);
    assert.ok(result.usage.segments >= 504);
    assert.deepEqual(admitStrokes(0, repeat(5, twisted), stock()), { ok: false, reason: 'segments', index: 4 });
  });

  it('rejects malformed limits, input and geometry', () => {
    assert.deepEqual(admitStrokes(-1, [], stock()), { ok: false, reason: 'limits' });
    assert.deepEqual(admitStrokes(0, [], stock(1, Infinity)), { ok: false, reason: 'limits' });
    assert.deepEqual(admitStrokes(0, [null], stock()), { ok: false, reason: 'invalid', index: 0 });
    assert.deepEqual(admitStrokes(0, [line(0)], stock()), { ok: false, reason: 'geometry', index: 0 });
  });
});
