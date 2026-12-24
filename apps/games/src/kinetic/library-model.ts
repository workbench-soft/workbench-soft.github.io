import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';
import { spatialSupport } from '../shared/spatial/spatial-catalog.ts';
import type { Space } from '../shared/machine-space.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { inventorySnapshot } from '../shared/machine-inventory.ts';
import { libraryMetadata } from './library-metadata.ts';
import { libraryNormalize } from './library-normalize.ts';
import { searchNames } from './library-search-names.ts';
import { libraryRowCopy } from './library-row-copy.ts';
import { countText } from './i18n/count-text.ts';

export type LibraryRow = { kind: Kind; allowed: boolean; available: number; label: string };
export type LibraryFilter = { query: string; category: string; availableOnly: boolean; showUnavailable: boolean };
export const defaultLibraryFilter: LibraryFilter = {
  query: '',
  category: 'all',
  availableOnly: false,
  showUnavailable: false,
};

const all = Object.keys(PARTS) as Kind[];
// A chute is drawn through depth, so the 2D sheet has no use for it.
const kinds = all.filter((kind) => !(PARTS[kind] as PartSpec).drawn);
// A part without 3D physics would stand still in a spatial world, so its card stays out.
const spatialKinds = all.filter((kind) => spatialSupport(kind).state === 'ready');

export function libraryRows(parts: Part[], level: number, space?: Space): LibraryRow[] {
  const inventory = getLevel(level)?.inventory;
  const remaining = inventorySnapshot(parts, level);
  const t = libraryRowCopy();
  return (space === 'spatial' ? spatialKinds : kinds).map((kind) => {
    const available = remaining(kind);
    const allowed = !inventory || Object.hasOwn(inventory, kind);
    return {
      kind,
      allowed,
      available,
      label: !allowed
        ? t.notInMission
        : inventory
          ? countText(t.lang, t.left, available)
          : available
            ? PARTS[kind].category
            : t.sceneLimit,
    };
  });
}

export function libraryMatches(row: LibraryRow, filter: LibraryFilter): boolean {
  return libraryMatcher(filter)(row);
}

export function libraryMatcher(filter: LibraryFilter): (row: LibraryRow) => boolean {
  const tokens = libraryNormalize(filter.query).split(' ');
  const names = searchNames.value;
  return (row) => {
    if ((!row.allowed && !filter.showUnavailable) || (filter.availableOnly && (!row.allowed || !row.available)))
      return false;
    if (filter.category !== 'all' && PARTS[row.kind].category !== filter.category) return false;
    const { searchable } = libraryMetadata(row.kind);
    return tokens.every((token) => searchable.includes(token) || names[row.kind]?.includes(token));
  };
}

const availability = (row: LibraryRow) => (!row.allowed ? 2 : row.available ? 0 : 1);

export function libraryOrder(rows: LibraryRow[], recent: readonly Kind[] = []): LibraryRow[] {
  const rank = new Map(recent.map((kind, index) => [kind, index]));
  return rows.toSorted(
    (a, b) =>
      availability(a) - availability(b) || (rank.get(a.kind) ?? recent.length) - (rank.get(b.kind) ?? recent.length),
  );
}
