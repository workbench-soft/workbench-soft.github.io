import type { Body } from './machine.ts';
import type { PhysicsEvent } from './machine-physics-event-types.ts';
import { isGoalEvidence } from './machine-goal-evidence.ts';

export const POWER_EVENT_LIMIT = 4096;
type Episodes = { events: PhysicsEvent[]; endTicks: number[]; truncated: boolean };
type PowerTrace = Episodes & { last: Map<string, number> };
const traces = new WeakMap<Body[], PowerTrace>();

export function recordDirectedPower(items: Body[], tick: number, sourceId: string, targetId: string) {
  if (sourceId === targetId) return;
  let trace = traces.get(items);
  if (!trace) {
    trace = { events: [], endTicks: [], truncated: false, last: new Map() };
    traces.set(items, trace);
  }
  if (trace.truncated) return;
  const key = sourceId + ':' + targetId;
  const last = trace.last.get(key);
  if (last !== undefined && trace.endTicks[last] >= tick - 1) {
    trace.endTicks[last] = tick;
    return;
  }
  if (trace.events.length >= POWER_EVENT_LIMIT) {
    trace.truncated = true;
    trace.last.clear();
    return;
  }
  trace.last.set(key, trace.events.length);
  trace.events.push({ type: 'transmission-power', sourceId, targetId, sourcePort: 'axle', targetPort: 'axle', tick });
  trace.endTicks.push(tick);
}

export function combinedPowerTrace(items: Body[], base: Episodes): Episodes {
  const power = traces.get(items);
  if (!power) return base;
  const events: PhysicsEvent[] = [];
  const endTicks: number[] = [];
  let i = 0;
  let j = 0;
  while (i < base.events.length || j < power.events.length) {
    if (j === power.events.length || (i < base.events.length && base.events[i].tick <= power.events[j].tick)) {
      events.push(base.events[i]);
      endTicks.push(base.endTicks[i++]);
    } else {
      events.push(power.events[j]);
      endTicks.push(power.endTicks[j++]);
    }
  }
  return { events, endTicks, truncated: base.truncated || power.truncated };
}

export function requiresPowerEvidence(rule: unknown): boolean {
  if (!isGoalEvidence(rule)) return false;
  const routes = rule.sequence === undefined ? rule.alternatives : [rule.sequence];
  return [...routes.flat(), ...(rule.forbidden ?? [])].some((pattern) => pattern.type === 'transmission-power');
}
