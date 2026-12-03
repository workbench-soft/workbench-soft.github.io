import type { PhysicsEvent } from './machine-physics-events.ts';
import { matchesTimedSequence, validTiming } from './machine-evidence-timing.ts';

export const GOAL_EVIDENCE_VERSION = 1;
export const EVIDENCE_RULE_LIMIT = 32;

export type EventPattern = Readonly<{
  type: PhysicsEvent['type'];
  sourceId: string;
  targetId: string;
  sourcePort?: 'signal-out' | 'axle';
  targetPort?: 'signal-in' | 'set' | 'reset' | 'axle';
  minTick?: number;
  maxTick?: number;
  minDuration?: number;
  maxDuration?: number;
  minDelay?: number;
  maxDelay?: number;
}>;
export type GoalEvidence = Readonly<{
  schemaVersion: typeof GOAL_EVIDENCE_VERSION;
  forbidden?: readonly EventPattern[];
}> &
  (
    | { readonly sequence: readonly EventPattern[]; readonly alternatives?: never }
    | { readonly alternatives: readonly (readonly EventPattern[])[]; readonly sequence?: never }
  );

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function id(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9-]{1,48}$/.test(value);
}

function validPorts(type: unknown, source: unknown, target: unknown): boolean {
  if (type === 'signal-high')
    return source === 'signal-out' && (target === 'signal-in' || target === 'set' || target === 'reset');
  if (type === 'transmission-load') return source === 'axle' && target === 'axle';
  return (type === 'contact' || type === 'field') && source === undefined && target === undefined;
}

function isPattern(value: unknown): value is EventPattern {
  if (!object(value)) return false;
  const { type, sourceId, targetId, sourcePort, targetPort } = value;
  if (!validPorts(type, sourcePort, targetPort) || !validTiming(value)) return false;
  return id(sourceId) && id(targetId) && sourceId !== targetId;
}

function hasDelay(item: EventPattern) {
  return item.minDelay !== undefined || item.maxDelay !== undefined;
}

export function isGoalEvidence(value: unknown): value is GoalEvidence {
  if (!object(value) || value.schemaVersion !== GOAL_EVIDENCE_VERSION) return false;
  const { sequence, alternatives, forbidden } = value;
  if ((sequence === undefined) === (alternatives === undefined)) return false;
  const routes = sequence === undefined ? alternatives : [sequence];
  if (!Array.isArray(routes) || !routes.length || routes.length > EVIDENCE_RULE_LIMIT) return false;
  if (forbidden !== undefined && !Array.isArray(forbidden)) return false;
  let count = forbidden?.length ?? 0;
  for (const route of routes) {
    if (!Array.isArray(route) || !route.length || (count += route.length) > EVIDENCE_RULE_LIMIT) return false;
    for (const item of route) if (!isPattern(item)) return false;
    if (hasDelay(route[0])) return false;
  }
  for (const item of forbidden ?? []) if (!isPattern(item) || hasDelay(item)) return false;
  return true;
}

function matches(event: PhysicsEvent, rule: EventPattern) {
  const direct = event.sourceId === rule.sourceId && event.targetId === rule.targetId;
  const reverse =
    event.type === 'transmission-load' && event.sourceId === rule.targetId && event.targetId === rule.sourceId;
  return (
    event.type === rule.type &&
    (direct || reverse) &&
    (!('sourcePort' in event) || (event.sourcePort === rule.sourcePort && event.targetPort === rule.targetPort)) &&
    event.tick >= (rule.minTick ?? 1) &&
    event.tick <= (rule.maxTick ?? Number.MAX_SAFE_INTEGER)
  );
}

// Absolute and relative windows refer to episode starts; duration is
// inclusive observed ticks, never inferred from elapsed wall time.
export function matchesGoalEvidence(
  rule: unknown,
  events: readonly PhysicsEvent[],
  truncated: boolean,
  endTicks?: readonly number[],
  observedTick?: number,
): boolean {
  if (truncated || !isGoalEvidence(rule)) return false;
  const qualified = (event: PhysicsEvent, pattern: EventPattern, index: number) => {
    const end = endTicks?.[index] ?? event.tick;
    const duration = end - event.tick + 1;
    return (
      matches(event, pattern) &&
      duration >= (pattern.minDuration ?? 1) &&
      (pattern.maxDuration === undefined ||
        (observedTick !== undefined &&
          endTicks?.[index] !== undefined &&
          end < observedTick &&
          duration <= pattern.maxDuration))
    );
  };
  if (rule.forbidden?.length && events.some((event, index) => rule.forbidden!.some((p) => qualified(event, p, index))))
    return false;
  const routes = rule.sequence === undefined ? rule.alternatives : [rule.sequence];
  return routes.some((route) => matchesTimedSequence(events, route, qualified));
}
