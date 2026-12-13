import { LIMIT, type Link, type Part } from './machine.ts';
import type { ReferenceWire } from './machine-puzzle-builder.ts';
import { makeConnection } from './machine-wires.ts';
import { validMissionConnection } from './machine-mission-connections.ts';
import { isTransmission } from './machine-transmission-rules.ts';
import { isHoistType } from './machine-hoist-rules.ts';
import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { objectiveError } from './machine-custom-goals.ts';

// Per-kind budgets, named as campaign levels name them. A kind without a budget allows none.
export const CONNECTION_KINDS = ['wires', 'transmissions', 'ropes', 'springs', 'welds', 'hoses'] as const;
export type ConnectionKind = (typeof CONNECTION_KINDS)[number];
export type CustomConnections = Partial<Record<ConnectionKind, number>>;

export function connectionKind(link: Link): ConnectionKind {
  if (link.type === 'wire') return 'wires';
  if (link.type === 'hose') return 'hoses';
  if (link.type === 'weld') return 'welds';
  if (link.type === 'rope' || isHoistType(link.type)) return 'ropes';
  return isTransmission(link) ? 'transmissions' : 'springs';
}

export function connectionUse(links: readonly Link[]): CustomConnections {
  const used: CustomConnections = {};
  for (const link of links) used[connectionKind(link)] = (used[connectionKind(link)] ?? 0) + 1;
  const ordered: CustomConnections = {};
  for (const kind of CONNECTION_KINDS) if (used[kind]) ordered[kind] = used[kind];
  return ordered;
}

const count = (value: unknown, min: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= LIMIT;

// Reads the budget fields of a level record; other fields are left to the caller.
export function levelConnections(input: object): CustomConnections {
  const level = input as Record<string, unknown>;
  const budget: CustomConnections = {};
  for (const kind of CONNECTION_KINDS) {
    if (level[kind] === undefined) continue;
    if (!count(level[kind], 1)) throw objectiveError('connectionBudget');
    budget[kind] = level[kind] as number;
  }
  return budget;
}

// An author budget may exceed the reference use, never fall below it.
export function customConnectionBudget(used: CustomConnections, input?: unknown): CustomConnections {
  if (input === undefined) return used;
  if (!isMissionRecord(input) || Object.keys(input).some((key) => !CONNECTION_KINDS.includes(key as ConnectionKind)))
    throw objectiveError('connectionBudget');
  const budget: CustomConnections = {};
  for (const kind of CONNECTION_KINDS) {
    const value = input[kind] ?? 0;
    if (!count(value, 0) || (used[kind] ?? 0) > (value as number)) throw objectiveError('connectionBudget');
    if (value) budget[kind] = value as number;
  }
  return budget;
}

export const connectionOverride = (used: CustomConnections, budget: CustomConnections) =>
  matchesMissionValue(budget, used) ? {} : { connections: budget };

export const copyWire = (wire: ReferenceWire) => [...wire] as ReferenceWire;
const wireShape = (wire: unknown) =>
  Array.isArray(wire) &&
  typeof wire[0] === 'string' &&
  typeof wire[1] === 'string' &&
  (wire.length === 2 || (wire.length === 3 && (wire[2] === 'set' || wire[2] === 'reset')));
export const isWireShape = (value: unknown): value is ReferenceWire[] =>
  Array.isArray(value) && value.length <= LIMIT && value.every(wireShape);

// Types come from the campaign rules, never from a file. Omit the budget to check rules only.
export function customLinks(parts: readonly Part[], wires: unknown, budget?: CustomConnections): Link[] {
  if (!Array.isArray(wires) || wires.length > LIMIT) throw objectiveError('connection');
  const links: Link[] = [];
  for (const wire of wires) {
    if (!validMissionConnection(wire, parts)) throw objectiveError('connection');
    const [a, b] = [wire[0], wire[1]].map((id) => parts.find((part) => part.id === id)!);
    const link = makeConnection(a!, b!, links, -1, 'link-' + links.length, parts, wire[2]);
    if (!link) throw objectiveError('connection');
    links.push(link);
  }
  const used = connectionUse(links);
  if (budget && CONNECTION_KINDS.some((kind) => (used[kind] ?? 0) > (budget[kind] ?? 0)))
    throw objectiveError('connectionBudget');
  return links;
}
