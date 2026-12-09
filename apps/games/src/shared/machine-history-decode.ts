import { copyPartGroup, isPartGroup } from './machine-part-groups.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { isPart, LIMIT, type Link } from './machine.ts';
import { copyPart } from './machine-part-settings.ts';
import { copyLink } from './machine-wire-roles.ts';
import {
  sameHistoryGroup,
  sameHistoryPart,
  sameHistoryLink,
  type EntityPatch,
  type Indexed,
  type HistoryPatch,
} from './machine-history-patch.ts';

const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

function link(value: unknown): Link | undefined {
  if (!object(value)) return;
  const parts = [value.from, value.to].map((id) => ({ id, kind: 'ball', x: 0, y: 0, a: 0 }));
  return isBlueprint({ parts, links: [value] }) ? copyLink(value as Link) : undefined;
}

function side<T extends { id: string }>(
  value: unknown,
  decode: (value: unknown) => T | undefined,
): Indexed<T>[] | undefined {
  if (!Array.isArray(value) || value.length > LIMIT) return;
  const result: Indexed<T>[] = [];
  const ids = new Set<string>(),
    indices = new Set<number>();
  for (const entry of value) {
    if (!object(entry) || !Number.isSafeInteger(entry.index) || Number(entry.index) < 0 || Number(entry.index) >= LIMIT)
      return;
    const item = decode(entry.value),
      index = Number(entry.index);
    if (!item || ids.has(item.id) || indices.has(index)) return;
    ids.add(item.id);
    indices.add(index);
    result.push({ value: item, index });
  }
  return result;
}

function entities<T extends { id: string }>(
  value: unknown,
  decode: (value: unknown) => T | undefined,
  same: (a?: T, b?: T) => boolean,
): EntityPatch<T> | undefined {
  if (!object(value)) return;
  const before = side(value.before, decode),
    after = side(value.after, decode);
  if (!before || !after) return;
  const old = new Map(before.map(({ value: item }) => [item.id, item]));
  const next = new Map(after.map(({ value: item }) => [item.id, item]));
  if ([...new Set([...old.keys(), ...next.keys()])].some((id) => same(old.get(id), next.get(id)))) return;
  return { before, after };
}

export function decodeHistoryPatch(value: unknown): HistoryPatch | undefined {
  if (!object(value)) return;
  const parts = entities(value.parts, (item) => (isPart(item) ? copyPart(item) : undefined), sameHistoryPart);
  const links = entities(value.links, link, sameHistoryLink);
  const groups = entities(
    value.groups,
    (item) => (isPartGroup(item) ? copyPartGroup(item) : undefined),
    sameHistoryGroup,
  );
  if (!parts || !links || (value.groups !== undefined && !groups)) return;
  if (![parts, links, groups].some((patch) => patch?.before.length || patch?.after.length)) return;
  const before = new Map(parts.before.map(({ value: item }) => [item.id, item.kind]));
  if (parts.after.some(({ value: item }) => before.has(item.id) && before.get(item.id) !== item.kind)) return;
  return { parts, links, ...(groups ? { groups } : {}) };
}
