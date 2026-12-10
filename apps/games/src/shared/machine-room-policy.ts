import { isCommandId } from './machine-edit-envelope.ts';

export const POLICY_COMMAND = 'room-policy';
export const POLICY_PROTOCOL = 1;
export const FREE_MODE = 'free';
/** Rooms stored before rounds existed keep this round until their mode changes. */
export const LEGACY_ROUND = '00000000-0000-4000-8000-000000000001';

export type PolicyScope = 'editors' | 'owner';
export type PolicyArea = 'run' | 'reset' | 'mission';
export type RoomPolicy = {
  v: typeof POLICY_PROTOCOL;
  rev: number;
  mode: string;
  roundId: string;
  run: PolicyScope;
  reset: PolicyScope;
  mission: PolicyScope;
  lastCommandId?: string;
};
export type PolicyPatch = Partial<Record<PolicyArea, PolicyScope>>;
export type PolicyCommand = {
  t: typeof POLICY_COMMAND;
  v: typeof POLICY_PROTOCOL;
  commandId: string;
  expectedPolicyRev: number;
  patch: PolicyPatch;
};
export type PolicyResult =
  | { t: 'policy-ack'; commandId: string; policyRev: number }
  | { t: 'policy-reject'; commandId: string; policyRev: number; reason: 'forbidden' | 'conflict' | 'invalid' };

export const POLICY_AREAS: readonly PolicyArea[] = ['run', 'reset', 'mission'];
const modePattern = /^[a-z][a-z0-9-]{0,23}$/;
const scope = (value: unknown): value is PolicyScope => value === 'editors' || value === 'owner';

export function defaultPolicy(): RoomPolicy {
  return { v: 1, rev: 0, mode: FREE_MODE, roundId: LEGACY_ROUND, run: 'editors', reset: 'editors', mission: 'editors' };
}

export function isRoomPolicy(value: unknown): value is RoomPolicy {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const p = value as RoomPolicy;
  return (
    p.v === POLICY_PROTOCOL &&
    Number.isSafeInteger(p.rev) &&
    p.rev >= 0 &&
    typeof p.mode === 'string' &&
    modePattern.test(p.mode) &&
    isCommandId(p.roundId) &&
    POLICY_AREAS.every((area) => scope(p[area])) &&
    (p.lastCommandId === undefined || isCommandId(p.lastCommandId))
  );
}

/** The view sent to clients: the last command identifier stays on the server. */
export function policyView(policy: RoomPolicy): RoomPolicy {
  const view = { ...policy };
  delete view.lastCommandId;
  return view;
}

export function parsePolicyCommand(value: unknown): PolicyCommand | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const c = value as PolicyCommand;
  if (c.t !== POLICY_COMMAND || c.v !== POLICY_PROTOCOL || !isCommandId(c.commandId)) return;
  if (!Number.isSafeInteger(c.expectedPolicyRev) || c.expectedPolicyRev < 0) return;
  if (!c.patch || typeof c.patch !== 'object' || Array.isArray(c.patch)) return;
  const keys = Object.keys(c.patch);
  if (!keys.length || !keys.every((key) => POLICY_AREAS.includes(key as PolicyArea))) return;
  if (!keys.every((key) => scope(c.patch[key as PolicyArea]))) return;
  const patch: PolicyPatch = {};
  for (const area of POLICY_AREAS) if (c.patch[area]) patch[area] = c.patch[area];
  return {
    t: POLICY_COMMAND,
    v: POLICY_PROTOCOL,
    commandId: c.commandId,
    expectedPolicyRev: c.expectedPolicyRev,
    patch,
  };
}

/** Policy as a client reads it from a snapshot; anything malformed reads as the default. */
export function readPolicy(value: unknown): RoomPolicy {
  return isRoomPolicy(value) ? value : defaultPolicy();
}

/** Keeps a command's round identifier through parsers that copy only known fields. */
export function keepRound<T extends object>(source: object, parsed: T | undefined): T | undefined {
  // turnId is the N07 turn guard read by worker/machine-mode-gate.ts.
  const { roundId, turnId } = source as { roundId?: unknown; turnId?: unknown };
  if (!parsed) return parsed;
  return { ...parsed, ...(roundId === undefined ? {} : { roundId }), ...(turnId === undefined ? {} : { turnId }) };
}
