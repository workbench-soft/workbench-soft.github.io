import { copyPartGroup, groupSignature, type PartGroup } from './machine-part-groups.ts';
import type { Blueprint, Link, Part } from './machine.ts';
import { copyPart, partSignature } from './machine-part-settings.ts';
import { copyLink, linkSignature } from './machine-wire-roles.ts';

export type Indexed<T> = { value: T; index: number };
export type EntityPatch<T> = { before: Indexed<T>[]; after: Indexed<T>[] };
export type HistoryPatch = { parts: EntityPatch<Part>; links: EntityPatch<Link>; groups?: EntityPatch<PartGroup> };
export const sameHistoryGroup = (a?: PartGroup, b?: PartGroup) =>
  JSON.stringify(a && groupSignature(a)) === JSON.stringify(b && groupSignature(b));
export const sameHistoryPart = (a?: Part, b?: Part) =>
  JSON.stringify(a && partSignature(a)) === JSON.stringify(b && partSignature(b));
export const sameHistoryLink = (a?: Link, b?: Link) =>
  JSON.stringify(a && linkSignature(a)) === JSON.stringify(b && linkSignature(b));

function difference<T extends { id: string }>(
  before: T[],
  after: T[],
  same: (a?: T, b?: T) => boolean,
  copy: (value: T) => T,
): EntityPatch<T> {
  const old = new Map(before.map((value) => [value.id, value]));
  const next = new Map(after.map((value) => [value.id, value]));
  const changed = new Set([...old.keys(), ...next.keys()].filter((id) => !same(old.get(id), next.get(id))));
  const pick = (values: T[]) =>
    values.flatMap((value, index) => (changed.has(value.id) ? [{ value: copy(value), index }] : []));
  return { before: pick(before), after: pick(after) };
}

export function historyPatch(before: Blueprint, after: Blueprint): HistoryPatch {
  const groups = difference(before.groups ?? [], after.groups ?? [], sameHistoryGroup, copyPartGroup);
  return {
    ...(groups.before.length || groups.after.length ? { groups } : {}),
    parts: difference(before.parts, after.parts, sameHistoryPart, copyPart),
    links: difference(before.links, after.links, sameHistoryLink, copyLink),
  };
}

export function historyTouches(patch: HistoryPatch): Set<string> {
  return new Set([
    ...[...(patch.groups?.before ?? []), ...(patch.groups?.after ?? [])].flatMap(({ value }) => [
      'group:' + value.id,
      ...value.members.map((id) => 'part:' + id),
    ]),
    ...[...patch.parts.before, ...patch.parts.after].map(({ value }) => 'part:' + value.id),
    ...[...patch.links.before, ...patch.links.after].flatMap(({ value }) => [
      'link:' + value.id,
      'part:' + value.from,
      'part:' + value.to,
    ]),
  ]);
}

export function historyOverlaps(a: HistoryPatch, b: ReadonlySet<string>) {
  return [...historyTouches(a)].some((id) => b.has(id));
}
