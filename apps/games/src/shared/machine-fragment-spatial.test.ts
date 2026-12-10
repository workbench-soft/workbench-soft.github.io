import { describe, expect, it } from 'vitest';
import type { Blueprint } from './machine.ts';
import { applyInsertFragment } from './machine-fragment-apply.ts';
import { extractFragment, remapFragment } from './machine-fragment.ts';
import { fragmentIds } from './machine-fragment-fixture.ts';

const q: [number, number, number, number] = [0, 0.6, 0, 0.8];
const spatial = (): Blueprint => ({
  parts: [
    { id: 'ramp', kind: 'ramp', x: 300, y: 500, z: 40, q, a: 0 },
    { id: 'ball', kind: 'ball', x: 320, y: 420, z: -60, a: 0 },
  ],
  links: [],
  space: 'spatial',
});

describe('Spatial clipboard fragments', () => {
  it('keeps depth, turn and the spatial world through copy and paste', () => {
    const { fragment } = extractFragment(spatial(), ['ramp', 'ball'])!;
    expect(fragment.design.space).toBe('spatial');
    const pasted = remapFragment(fragment, 24, -8, fragmentIds())!;
    expect(pasted.space).toBe('spatial');
    expect(pasted.parts.map(({ x, y, z, q: turn }) => ({ x, y, z, q: turn }))).toEqual([
      { x: 324, y: 492, z: 40, q },
      { x: 344, y: 412, z: -60, q: undefined },
    ]);
    const target = spatial();
    expect(applyInsertFragment(target, -1, { t: 'insert-fragment', fragment: pasted })).toBe(true);
    expect(target.parts.slice(2).map(({ z }) => z)).toStrictEqual([40, -60]);
  });

  it('refuses spatial parts in a planar world and keeps that world unchanged', () => {
    const pasted = remapFragment(extractFragment(spatial(), ['ramp'])!.fragment, 0, 0, fragmentIds())!;
    const planar: Blueprint = { parts: [{ id: 'crate', kind: 'crate', x: 10, y: 10, a: 0 }], links: [] };
    const before = structuredClone(planar);
    expect(applyInsertFragment(planar, -1, { t: 'insert-fragment', fragment: pasted })).toBe(false);
    expect(planar).toStrictEqual(before);
  });

  it('keeps planar fragments free of a space field, so their bytes stay the same', () => {
    const planar: Blueprint = { parts: [{ id: 'crate', kind: 'crate', x: 10, y: 10, a: 0 }], links: [] };
    const { fragment } = extractFragment(planar, ['crate'])!;
    expect('space' in fragment.design).toBe(false);
    expect(
      applyInsertFragment(spatial(), -1, {
        t: 'insert-fragment',
        fragment: remapFragment(fragment, 0, 0, fragmentIds())!,
      }),
    ).toBe(true);
  });
});
