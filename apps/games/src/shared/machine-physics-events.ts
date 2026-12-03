import type { Body } from './machine.ts';
import { matchesGoalEvidence } from './machine-goal-evidence.ts';

export const PHYSICS_EVENT_VERSION = 1;
export const EVENT_LIMIT = 4096;
export type PhysicsEvent = Readonly<{
  type: 'contact' | 'field';
  sourceId: string;
  targetId: string;
  tick: number;
}>;
type Trace = {
  tick: number;
  events: PhysicsEvent[];
  lastSeen: Map<string, number>;
  truncated: boolean;
};

const traces = new WeakMap<Body[], Trace>();

// A new body array is a new run, just as it is for the Planck world.
export function beginEventTick(items: Body[]) {
  let trace = traces.get(items);
  if (!trace) {
    trace = { tick: 0, events: [], lastSeen: new Map(), truncated: false };
    traces.set(items, trace);
  }
  trace.tick++;
}

export function recordPhysicsEvent(items: Body[], type: PhysicsEvent['type'], sourceId: string, targetId: string) {
  const trace = traces.get(items);
  if (!trace || sourceId === targetId || trace.truncated) return;
  // IDs exclude the separator. Sustained interaction is one episode; a
  // subsequent interaction after a gap gets its own start tick.
  const key = [type, sourceId, targetId].join(':');
  const last = trace.lastSeen.get(key);
  if (last !== undefined && last >= trace.tick - 1) {
    trace.lastSeen.set(key, trace.tick);
    return;
  }
  if (trace.events.length >= EVENT_LIMIT) {
    trace.truncated = true;
    trace.lastSeen.clear();
    return;
  }
  trace.lastSeen.set(key, trace.tick);
  trace.events.push({ type, sourceId, targetId, tick: trace.tick });
}

export function hasPhysicsEvidence(items: Body[], rule: unknown): boolean {
  const trace = traces.get(items);
  return !!trace && matchesGoalEvidence(rule, trace.events, trace.truncated);
}

// A truncated trace is not complete evidence for an absence or ordering claim.
export function physicsEventTrace(items: Body[]) {
  const trace = traces.get(items);
  return {
    schemaVersion: PHYSICS_EVENT_VERSION,
    tick: trace?.tick ?? 0,
    truncated: trace?.truncated ?? false,
    events: trace?.events.map((event) => ({ ...event })) ?? [],
  };
}
