import { PLAYER_LIMIT, type CompetitionState, type Competitor } from './machine-mode-types.ts';

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export const id = (value: unknown): value is string => typeof value === 'string' && uuid.test(value);
export const count = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;
export const time = (value: unknown) => value === undefined || (typeof value === 'number' && Number.isFinite(value));
export const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

const attempt = (a: unknown) =>
  a === undefined ||
  (object(a) &&
    typeof a.runId === 'string' &&
    count(a.rev) &&
    typeof a.won === 'boolean' &&
    count(a.parts) &&
    count(a.ticks));

const competitor = (c: unknown): c is Competitor =>
  object(c) &&
  id(c.participantId) &&
  ['building', 'evaluating', 'finished', 'forfeited'].includes(c.status as string) &&
  count(c.worldRev) &&
  count(c.attempts) &&
  attempt(c.best) &&
  attempt(c.last);

export function isCompetitionState(c: unknown): c is CompetitionState {
  return (
    object(c) &&
    count(c.startRev) &&
    typeof c.startHash === 'string' &&
    time(c.deadline) &&
    Array.isArray(c.competitors) &&
    c.competitors.length <= PLAYER_LIMIT &&
    c.competitors.every(competitor) &&
    Array.isArray(c.pending) &&
    c.pending.every((p) => object(p) && id(p.participantId) && count(p.rev) && typeof p.runId === 'string')
  );
}
