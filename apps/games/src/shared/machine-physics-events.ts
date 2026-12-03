import type { Body } from './machine.ts';
import { matchesGoalEvidence } from './machine-goal-evidence.ts';
import { combinedSignalTrace, recordLowSignal, requiresLowSignalEvidence } from './machine-low-signal-trace.ts';

export const PHYSICS_EVENT_VERSION = 1;
export const EVENT_LIMIT = 4096;
type EventIdentity = Readonly<{ sourceId: string; targetId: string; tick: number }>;
export type PhysicsEvent = EventIdentity &
  (
    | { readonly type: 'contact' | 'field' }
    | {
        readonly type: 'signal-high' | 'signal-low';
        readonly sourcePort: 'signal-out';
        readonly targetPort: 'signal-in' | 'set' | 'reset';
      }
    | { readonly type: 'transmission-load'; readonly sourcePort: 'axle'; readonly targetPort: 'axle' }
  );
type Trace = {
  tick: number;
  events: PhysicsEvent[];
  endTicks: number[];
  lastEpisode: Map<string, number>;
  truncated: boolean;
};

const traces = new WeakMap<Body[], Trace>();

// A new body array is a new run, just as it is for the Planck world.
export function beginEventTick(items: Body[]) {
  let trace = traces.get(items);
  if (!trace) {
    trace = { tick: 0, events: [], endTicks: [], lastEpisode: new Map(), truncated: false };
    traces.set(items, trace);
  }
  trace.tick++;
}

export function recordPhysicsEvent(
  items: Body[],
  type: PhysicsEvent['type'],
  sourceId: string,
  targetId: string,
  signalPort: 'signal-in' | 'set' | 'reset' = 'signal-in',
) {
  const trace = traces.get(items);
  if (!trace || sourceId === targetId) return;
  if (type === 'signal-low') return recordLowSignal(items, trace.tick, sourceId, targetId, signalPort);
  if (trace.truncated) return;
  // IDs exclude the separator. Sustained interaction is one episode; a
  // subsequent interaction after a gap gets its own start tick.
  if (type === 'transmission-load' && sourceId > targetId) [sourceId, targetId] = [targetId, sourceId];
  const key = [type, sourceId, targetId, signalPort].join(':');
  const last = trace.lastEpisode.get(key);
  if (last !== undefined && trace.endTicks[last] >= trace.tick - 1) {
    trace.endTicks[last] = trace.tick;
    return;
  }
  if (trace.events.length >= EVENT_LIMIT) {
    trace.truncated = true;
    trace.lastEpisode.clear();
    return;
  }
  trace.lastEpisode.set(key, trace.events.length);
  trace.endTicks.push(trace.tick);
  const identity = { sourceId, targetId, tick: trace.tick };
  trace.events.push(
    type === 'signal-high'
      ? { ...identity, type, sourcePort: 'signal-out', targetPort: signalPort }
      : type === 'transmission-load'
        ? { ...identity, type, sourcePort: 'axle', targetPort: 'axle' }
        : { ...identity, type },
  );
}

export function hasPhysicsEvidence(items: Body[], rule: unknown): boolean {
  const trace = traces.get(items);
  if (!trace) return false;
  const data = requiresLowSignalEvidence(rule)
    ? combinedSignalTrace(items, trace.events, trace.endTicks, trace.truncated)
    : trace;
  return matchesGoalEvidence(rule, data.events, data.truncated, data.endTicks, trace.tick);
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

// V2 diagnostic episodes retain observed duration without changing the
// original V1 event snapshots consumed by existing clients and tests.
export function physicsEpisodeTrace(items: Body[]) {
  const trace = traces.get(items);
  return {
    schemaVersion: 2 as const,
    tick: trace?.tick ?? 0,
    truncated: trace?.truncated ?? false,
    events: trace?.events.map((event, index) => ({ ...event, endTick: trace.endTicks[index] })) ?? [],
  };
}

export function physicsCombinedEpisodeTrace(items: Body[]) {
  const trace = traces.get(items);
  const data = combinedSignalTrace(items, trace?.events ?? [], trace?.endTicks ?? [], trace?.truncated ?? false);
  return {
    schemaVersion: 3 as const,
    tick: trace?.tick ?? 0,
    truncated: data.truncated,
    events: data.events.map((event, index) => ({ ...event, endTick: data.endTicks[index] })),
  };
}
