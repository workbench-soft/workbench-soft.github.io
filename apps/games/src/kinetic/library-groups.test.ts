import { describe, expect, it } from 'vitest';
import { groupLibraryRows, libraryFamily } from './library-groups.ts';
import { libraryOrder, libraryRows } from './library-model.ts';

describe('Parts library families', () => {
  it('assigns recognisable part families', () => {
    expect(libraryFamily('ball')).toBe('Balls');
    expect(libraryFamily('steel')).toBe('Balls');
    expect(libraryFamily('smallBrassBall')).toBe('Balls');
    expect(libraryFamily('beam')).toBe('Planks & tracks');
    expect(libraryFamily('ramp')).toBe('Planks & tracks');
    expect(libraryFamily('crate')).toBe('Blocks & weights');
    expect(libraryFamily('wheel')).toBe('Motors & drives');
    expect(libraryFamily('gearSmall')).toBe('Mechanical linkages');
    expect(libraryFamily('ropeAnchor')).toBe('Mechanical linkages');
    expect(libraryFamily('andGate')).toBe('Electricity');
    expect(libraryFamily('airCompressor')).toBe('Air & magnets');
    expect(libraryFamily('balloon')).toBe('Air & magnets');
    expect(libraryFamily('marbleBasket')).toBe('Targets & containers');
    expect(libraryFamily('toyCheese')).toBe('Toys');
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
