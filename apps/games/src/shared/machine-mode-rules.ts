import type { RoomRole } from './machine-participant.ts';
import { FREE_MODE, type PolicyArea, type RoomPolicy } from './machine-room-policy.ts';

/**
 * One gate for every room mutation: room access and the owner policy. The game
 * mode and its rules live in `kinetic-mode-v1` and run before this gate.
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
export type ModeDenial = 'forbidden';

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
  // The policy record always holds `free`. Another value comes from a newer build, so the room stays read-only.
  return ctx.policy.mode === FREE_MODE ? undefined : 'forbidden';
}
