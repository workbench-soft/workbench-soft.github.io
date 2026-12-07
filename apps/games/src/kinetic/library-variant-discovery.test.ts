import { describe, expect, it } from 'vitest';
import { defaultLibraryFilter, libraryMatches, libraryRows } from './library-model.ts';
import { libraryMetadata } from './library-metadata.ts';

describe('W03 new part discovery', () => {
  it('finds useful variants by material, size or physical purpose in the free workshop', () => {
    const rows = libraryRows([], -1);
    for (const [kind, query, material] of [
      ['woodBall', 'wood sphere', 'Wood'],
      ['hardwoodCube', 'wood stack', 'Wood'],
      ['extendedRail', 'steel bridge', 'Steel'],
      ['thinGuide', 'steel clearance', 'Steel'],
      ['rubberBrake', 'rubber brake', 'Rubber'],
      ['feltBrake', 'felt damp', 'Felt'],
    ] as const) {
      const row = rows.find((entry) => entry.kind === kind)!;
      expect(row.allowed).toBe(true);
      expect(libraryMatches(row, { ...defaultLibraryFilter, query })).toBe(true);
      expect(libraryMetadata(kind).material).toBe(material);
      expect(libraryMetadata(kind).purpose).not.toBe('');
    }
  });
});
