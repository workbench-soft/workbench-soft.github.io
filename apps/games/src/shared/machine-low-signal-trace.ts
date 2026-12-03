import type { Body } from './machine.ts';
import type { PhysicsEvent } from './machine-physics-events.ts';
import { isGoalEvidence } from './machine-goal-evidence.ts';

const LOW_EVENT_LIMIT = 4096;

type LowTrace = {
  events: PhysicsEvent[];
  endTicks: number[];
  last: Map<string, number>;
  truncated: boolean;
};
const traces = new WeakMap<Body[], LowTrace>();

// Keep low episodes in a separate bounded stream so existing high/contact
// evidence never loses capacity or changes its historical diagnostic format.
export function recordLowSignal(
  items: Body[],
  tick: number,
  sourceId: string,
  targetId: string,
  targetPort: 'signal-in' | 'set' | 'reset',
) {
  let trace = traces.get(items);
  if (!trace) {
    trace = { events: [], endTicks: [], last: new Map(), truncated: false };
    traces.set(items, trace);
  }
  if (trace.truncated || sourceId === targetId) return;
  const key = [sourceId, targetId, targetPort].join(':');
  const last = trace.last.get(key);
  if (last !== undefined && trace.endTicks[last] >= tick - 1) {
    trace.endTicks[last] = tick;
    return;
  }
  if (trace.events.length >= LOW_EVENT_LIMIT) {
    trace.truncated = true;
    trace.last.clear();
    return;
  }
  trace.last.set(key, trace.events.length);
  trace.events.push({ type: 'signal-low', sourceId, targetId, sourcePort: 'signal-out', targetPort, tick });
  trace.endTicks.push(tick);
}

export function combinedSignalTrace(items: Body[], events: PhysicsEvent[], endTicks: number[], truncated: boolean) {
  const low = traces.get(items);
  if (!low) return { events, endTicks, truncated };
  const combined = [
    ...events.map((event, i) => ({ event, end: endTicks[i] })),
    ...low.events.map((event, i) => ({ event, end: low.endTicks[i] })),
  ].sort((a, b) => a.event.tick - b.event.tick);
  return {
    events: combined.map((item) => item.event),
    endTicks: combined.map((item) => item.end),
    truncated: truncated || low.truncated,
  };
}

export function requiresLowSignalEvidence(rule: unknown): boolean {
  if (!isGoalEvidence(rule)) return false;
  const routes = rule.sequence === undefined ? rule.alternatives : [rule.sequence];
  return [...routes.flat(), ...(rule.forbidden ?? [])].some((pattern) => pattern.type === 'signal-low');
}
