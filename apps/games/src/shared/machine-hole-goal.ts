import type { Body, Part } from './machine.ts';
import type { Goal, Level } from './machine-level-types.ts';
import { physicsTraces } from './machine-physics-trace-state.ts';
import { holeSize } from './machine-terrain-resolve.ts';

type Settle = { tick: number; count: number };
const settling = new WeakMap<Part[], Map<number, Settle>>();

// The ball counts once its centre sits inside the cup, in depth too when the cup has z, and it moves slower
// than maxSpeed for settleTicks ticks in a row. Previews never settle.
export function holeReached(goal: Goal, index: number, parts: Part[]): boolean {
  const trace = physicsTraces.get(parts as Body[]);
  const body = parts.find((part) => part.id === goal.id) as Partial<Body> | undefined;
  if (!trace || !body || body.vx === undefined || body.vy === undefined) return false;
  const { radius, depth, settleTicks, maxSpeed } = holeSize(goal);
  const inside =
    Math.abs(body.x! - goal.x) <= radius &&
    body.y! >= goal.y &&
    body.y! <= goal.y + depth &&
    (goal.z === undefined || Math.abs((body.z ?? 0) - goal.z) <= radius) &&
    Math.hypot(body.vx, body.vy) <= maxSpeed;
  const states = settling.get(parts) ?? new Map<number, Settle>();
  settling.set(parts, states);
  const last = states.get(index);
  if (last?.tick === trace.tick) return last.count >= settleTicks;
  const count = inside ? (last && last.tick === trace.tick - 1 ? last.count : 0) + 1 : 0;
  states.set(index, { tick: trace.tick, count });
  return count >= settleTicks;
}

export type TerrainFailure =
  | { code: 'hazard'; partId: string; zoneId: string }
  | { code: 'gate-order'; partId: string; zoneId: string };

function gatesInOrder(level: Level) {
  return (level.zones ?? [])
    .filter((zone) => zone.kind === 'gate')
    .toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((zone) => zone.id);
}

// Ordered first passes of each gate by the given part.
export function gatePasses(level: Level, parts: Part[], partId: string): string[] {
  const gates = new Set(gatesInOrder(level));
  const seen: string[] = [];
  for (const event of physicsTraces.get(parts as Body[])?.events ?? [])
    if (
      event.type === 'gate' &&
      event.sourceId === partId &&
      gates.has(event.targetId) &&
      !seen.includes(event.targetId)
    )
      seen.push(event.targetId);
  return seen;
}

// A goal part that touched a hazard or took a gate out of order fails the run.
export function terrainFailure(level: Level, parts: Part[]): TerrainFailure | undefined {
  const order = gatesInOrder(level);
  const events = physicsTraces.get(parts as Body[])?.events ?? [];
  for (const goal of level.goals) {
    const hazard = events.find((event) => event.type === 'hazard' && event.sourceId === goal.id);
    if (hazard) return { code: 'hazard', partId: goal.id, zoneId: hazard.targetId };
    const passes = gatePasses(level, parts, goal.id);
    const wrong = passes.findIndex((id, i) => id !== order[i]);
    if (wrong >= 0) return { code: 'gate-order', partId: goal.id, zoneId: passes[wrong] };
  }
  return undefined;
}

// Every gate must be passed, in order, before a goal of that part counts.
export function terrainGoalReady(level: Level, parts: Part[], goal: Goal): boolean {
  const order = gatesInOrder(level);
  if (!order.length && !(level.zones ?? []).some((zone) => zone.kind === 'hazard')) return true;
  if (terrainFailure(level, parts)) return false;
  const passes = gatePasses(level, parts, goal.id);
  return order.every((id, i) => passes[i] === id);
}
