import { describe, expect, it } from 'vitest';
import { groupLibraryRows, libraryFamily } from './library-groups.ts';
import { libraryOrder, libraryRows } from './library-model.ts';

describe('Parts library families', () => {
  it('assigns recognisable part families', () => {
    expect(libraryFamily('ball')).toBe('balls');
    expect(libraryFamily('steel')).toBe('balls');
    expect(libraryFamily('smallBrassBall')).toBe('balls');
    expect(libraryFamily('beam')).toBe('planks');
    expect(libraryFamily('ramp')).toBe('planks');
    expect(libraryFamily('crate')).toBe('blocks');
    expect(libraryFamily('wheel')).toBe('motors');
    expect(libraryFamily('gearSmall')).toBe('linkages');
    expect(libraryFamily('ropeAnchor')).toBe('linkages');
    expect(libraryFamily('andGate')).toBe('electricity');
    expect(libraryFamily('airCompressor')).toBe('air');
    expect(libraryFamily('balloon')).toBe('air');
    expect(libraryFamily('marbleBasket')).toBe('targets');
    expect(libraryFamily('toyCheese')).toBe('toys');
  });

  it('includes every catalogue row exactly once, preserving order within each family', () => {
    const rows = libraryOrder(libraryRows([], -1).map((row) => ({ ...row, available: row.kind === 'ball' ? 0 : 1 })));
    const groups = groupLibraryRows(rows);
    expect(groups).toHaveLength(9);
    expect(groups.flatMap((group) => group.rows.map((row) => row.kind)).toSorted()).toEqual(
      rows.map((row) => row.kind).toSorted(),
    );
    for (const group of groups)
      expect(group.rows).toEqual(rows.filter((row) => libraryFamily(row.kind) === group.family));
    expect(groups[0]?.rows.at(-1)?.kind).toBe('ball');
  });
});
