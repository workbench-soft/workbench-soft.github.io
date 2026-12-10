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
};
/** Rounds, turns and phases belong to the mode record of N06-N08, checked before this gate. */
export type ModeDenial = 'forbidden';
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
  const area = policyArea(action);
  if (area && !policyAllows(ctx.role, ctx.policy, area)) return 'forbidden';
  // An unknown mode fails closed: a room stored by a newer build stays read-only.
  const rules = registry.get(ctx.policy.mode);
  return rules ? rules.authorize(ctx, action) : 'forbidden';
}
