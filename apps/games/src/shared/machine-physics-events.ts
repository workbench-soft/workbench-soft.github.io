import type { Body } from './machine.ts';
import { matchesGoalEvidence } from './machine-goal-evidence.ts';
import { combinedSignalTrace, recordLowSignal, requiresLowSignalEvidence } from './machine-low-signal-trace.ts';
import { combinedPowerTrace, recordDirectedPower, requiresPowerEvidence } from './machine-power-trace.ts';
import type { PhysicsEvent, Trace } from './machine-physics-event-types.ts';
export type { PhysicsEvent } from './machine-physics-event-types.ts';

export const PHYSICS_EVENT_VERSION = 1;
export const EVENT_LIMIT = 4096;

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
  if (type === 'transmission-power') return recordDirectedPower(items, trace.tick, sourceId, targetId);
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
  const base = requiresLowSignalEvidence(rule)
    ? combinedSignalTrace(items, trace.events, trace.endTicks, trace.truncated)
    : trace;
  const data = requiresPowerEvidence(rule) ? combinedPowerTrace(items, base) : base;
  return matchesGoalEvidence(rule, data.events, data.truncated, data.endTicks, trace.tick);
}

export function physicsEventTrace(items: Body[]) {
  const trace = traces.get(items);
  return {
    schemaVersion: PHYSICS_EVENT_VERSION,
    tick: trace?.tick ?? 0,
    truncated: trace?.truncated ?? false,
    events: trace?.events.map((event) => ({ ...event })) ?? [],
  };
}

// V2 retains episode duration without changing V1 snapshots.
export function physicsEpisodeTrace(items: Body[]) {
  const trace = traces.get(items);
  return {
    schemaVersion: 2 as const,
    tick: trace?.tick ?? 0,
    truncated: trace?.truncated ?? false,
    events: trace?.events.map((event, index) => ({ ...event, endTick: trace.endTicks[index] })) ?? [],
  };
}

export function physicsCombinedEpisodeTrace(items: Body[], includePower = false) {
  const trace = traces.get(items);
  const base = combinedSignalTrace(items, trace?.events ?? [], trace?.endTicks ?? [], trace?.truncated ?? false);
  const data = includePower ? combinedPowerTrace(items, base) : base;
  return {
    schemaVersion: includePower ? (4 as const) : (3 as const),
    tick: trace?.tick ?? 0,
    truncated: data.truncated,
    events: data.events.map((event, index) => ({ ...event, endTick: data.endTicks[index] })),
  };
}
