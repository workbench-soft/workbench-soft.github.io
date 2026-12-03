import type { PhysicsEvent } from './machine-physics-events.ts';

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
}>;
export type GoalEvidence = Readonly<{
  schemaVersion: typeof GOAL_EVIDENCE_VERSION;
  sequence: readonly EventPattern[];
  forbidden?: readonly EventPattern[];
}>;

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function id(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9-]{1,48}$/.test(value);
}

function tick(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function validPorts(type: unknown, source: unknown, target: unknown): boolean {
  if (type === 'signal-high') return source === 'signal-out' && (target === 'signal-in' || target === 'set' || target === 'reset');
  if (type === 'transmission-load') return source === 'axle' && target === 'axle';
  return (type === 'contact' || type === 'field') && source === undefined && target === undefined;
}

function pattern(value: unknown): value is EventPattern {
  if (!object(value)) return false;
  const { type, sourceId, targetId, sourcePort, targetPort, minTick, maxTick } = value;
  return (
    validPorts(type, sourcePort, targetPort) &&
    id(sourceId) &&
    id(targetId) &&
    sourceId !== targetId &&
    (minTick === undefined || tick(minTick)) &&
    (maxTick === undefined || tick(maxTick)) &&
    (minTick === undefined || maxTick === undefined || (tick(minTick) && tick(maxTick) && minTick <= maxTick))
  );
}

export function isGoalEvidence(value: unknown): value is GoalEvidence {
  if (!object(value) || value.schemaVersion !== GOAL_EVIDENCE_VERSION) return false;
  const { sequence, forbidden } = value;
  if (!Array.isArray(sequence) || !sequence.length || sequence.length > EVIDENCE_RULE_LIMIT) return false;
  if (forbidden !== undefined && !Array.isArray(forbidden)) return false;
  if (sequence.length + (forbidden?.length ?? 0) > EVIDENCE_RULE_LIMIT) return false;
  for (const item of sequence) if (!pattern(item)) return false;
  for (const item of forbidden ?? []) if (!pattern(item)) return false;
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

// V1 uses episode start ticks, inclusive absolute windows and strictly
// increasing ticks. Same-tick solver callback order cannot prove causality.
export function matchesGoalEvidence(rule: unknown, events: readonly PhysicsEvent[], truncated: boolean): boolean {
  if (truncated || !isGoalEvidence(rule)) return false;
  let next = 0;
  let previousTick = 0;
  for (const event of events) {
    if (rule.forbidden?.some((item) => matches(event, item))) return false;
    if (next < rule.sequence.length && event.tick > previousTick && matches(event, rule.sequence[next])) {
      next++;
      previousTick = event.tick;
    }
  }
  return next === rule.sequence.length;
}
