import { describe, expect, it } from 'vitest';
import { precisePose } from './machine-precision.ts';
import { applyEdit } from './machine-commands.ts';
import { type Blueprint, type Part } from './machine.ts';

const ball: Part = { id: 'ball', kind: 'ball', x: 10, y: 20, a: 0 };
describe('Precision edits and individual links', () => {
  it('preserves identity and converts fractional degrees without snapping', () => {
    const next = precisePose(ball, 12.25, -5.5, 22.5);
    expect(next).toEqual({ ...ball, x: 12.25, y: -5.5, a: Math.PI / 8 });
    expect(precisePose(ball, Infinity, 0, 0)).toBeUndefined();
    expect(precisePose(ball, 0, 8193, 0)).toBeUndefined();
    expect(precisePose(ball, 0, 0, NaN)).toBeUndefined();
  });
  it('removes only the requested connection and never a part', () => {
    const design: Blueprint = { parts: [ball, { ...ball, id: 'b' }, { ...ball, id: 'c' }], links: [] };
    expect(applyEdit(design, -1, { t: 'link', from: 'ball', to: 'b' }, () => 'first')).toBe(true);
    expect(applyEdit(design, -1, { t: 'link', from: 'ball', to: 'c' }, () => 'second')).toBe(true);
    expect(applyEdit(design, -1, { t: 'unlink', id: 'first' })).toBe(true);
    expect(design.links.map((link) => link.id)).toEqual(['second']);
    expect(applyEdit(design, -1, { t: 'unlink', id: 'ball' })).toBe(false);
    expect(design.parts).toHaveLength(3);
  });
  it('rejects moving a locked fixture through the same server rule', () => {
    const fixture = { ...ball, id: 'challenge-ball' };
    const design: Blueprint = { parts: [fixture], links: [] };
    expect(applyEdit(design, -1, { t: 'edit', part: precisePose(fixture, 0, 0, 0) })).toBe(false);
    expect(design.parts).toEqual([fixture]);
  });
});
