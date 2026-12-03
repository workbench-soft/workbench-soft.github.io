import { PARTS, type Kind } from '../shared/machine.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { inventorySnapshot } from '../shared/machine-inventory.ts';
import type { Part } from '../shared/machine.ts';

export type LibraryRow = { kind: Kind; allowed: boolean; available: number; label: string };
export type LibraryFilter = { query: string; category: string; availableOnly: boolean };

const kinds = Object.keys(PARTS) as Kind[];
const normalize = (value: string) =>
  value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const searchIndex = new Map(
  kinds.map((kind) => {
    const p = PARTS[kind];
    return [kind, normalize([kind, p.name, p.category, p.detail ?? ''].join(' '))];
  }),
);

export function libraryRows(parts: Part[], level: number): LibraryRow[] {
  const inventory = getLevel(level)?.inventory;
  const remaining = inventorySnapshot(parts, level);
  return kinds.map((kind) => {
    const available = remaining(kind);
    return {
      kind,
      allowed: !inventory || Object.hasOwn(inventory, kind),
      available,
      label: inventory ? available + ' left' : PARTS[kind].category,
    };
  });
}

export function libraryMatches(row: LibraryRow, filter: LibraryFilter): boolean {
  if (!row.allowed || (filter.availableOnly && row.available === 0)) return false;
  if (filter.category !== 'all' && PARTS[row.kind].category !== filter.category) return false;
  const searchable = searchIndex.get(row.kind) ?? '';
  return normalize(filter.query)
    .split(' ')
    .every((token) => searchable.includes(token));
}
