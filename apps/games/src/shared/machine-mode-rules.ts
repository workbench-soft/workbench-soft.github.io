import type { RoomRole } from './machine-participant.ts';
import { FREE_MODE, type PolicyArea, type RoomPolicy } from './machine-room-policy.ts';

/**
 * One gate for every room mutation. Free co-op is the default mode; the
 * specialization, turn and competition modes register their own rules here and
 * receive the same authenticated context. Rules never see client-supplied
 * roles, elapsed time, scores or victory.
 */
export type ModeAction =
  | { kind: 'edit'; op: string }
  | { kind: 'run'; op: 'step' | 'speed' }
  | { kind: 'transport'; op: 'play' | 'pause' | 'reset' | 'level' | 'switch' };
export type ModeContext = {
  actorId?: string;
  role: RoomRole;
  policy: RoomPolicy;
  /** The round the client built the command for; absent from older clients. */
  roundId?: string;
};
export type ModeDenial = 'forbidden' | 'round';
export type ModeRules = { authorize(ctx: ModeContext, action: ModeAction): ModeDenial | undefined };

const freeRules: ModeRules = { authorize: () => undefined };
const registry = new Map<string, ModeRules>([[FREE_MODE, freeRules]]);

export function registerModeRules(mode: string, rules: ModeRules) {
  registry.set(mode, rules);
}

export function modeRules(mode: string): ModeRules | undefined {
  return registry.get(mode);
}

/** The policy area an action belongs to, or none for design edits. */
export function policyArea(action: ModeAction): PolicyArea | undefined {
  if (action.kind === 'edit') return;
  if (action.kind === 'run') return 'run';
  if (action.op === 'reset') return 'reset';
  if (action.op === 'level') return 'mission';
  // The switch press is part of operating a running machine.
  return 'run';
}

/** Room access and owner policy, before any mode rule. */
export function policyAllows(role: RoomRole | undefined, policy: RoomPolicy, area: PolicyArea) {
  if (role === 'viewer') return false;
  return policy[area] === 'editors' || role === 'owner';
}

export function authorizeAction(ctx: ModeContext, action: ModeAction): ModeDenial | undefined {
  if (ctx.role === 'viewer') return 'forbidden';
  if (ctx.roundId !== undefined && ctx.roundId !== ctx.policy.roundId) return 'round';
  const area = policyArea(action);
  if (area && !policyAllows(ctx.role, ctx.policy, area)) return 'forbidden';
  // An unknown mode fails closed: a room stored by a newer build stays read-only.
  const rules = registry.get(ctx.policy.mode);
  return rules ? rules.authorize(ctx, action) : 'forbidden';
}
