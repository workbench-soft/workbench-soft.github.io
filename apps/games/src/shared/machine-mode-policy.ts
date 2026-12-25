import type { ModeNoticeCode } from './machine-mode-notice.ts';
import { holds } from './machine-mode-roles.ts';
import type { ModeState, Specialty } from './machine-mode-types.ts';

export type ModeAction =
  | { kind: 'design'; needed: ReadonlySet<Specialty> }
  | { kind: 'history' }
  | { kind: 'run' }
  | { kind: 'mission' };

export const isPlayer = (state: ModeState, actor: string | undefined) =>
  !!actor && state.players.some((p) => p.participantId === actor);

// Authorize a shared-room command for the authenticated actor. The server
// never reads a client-supplied owner, role, score or elapsed time.
export function authorizeAction(
  state: ModeState,
  actor: string | undefined,
  action: ModeAction,
  turnId?: unknown,
): ModeNoticeCode | undefined {
  if (state.mode === 'free') return;
  // The lobby is where the host picks the mission of the coming round.
  if (state.phase === 'lobby' && action.kind === 'mission' && canControlRound(state, actor)) return;
  if (state.mode === 'competition') return state.phase === 'playing' ? 'competition-locked' : 'phase';
  if (state.phase !== 'playing') return 'phase';
  if (!isPlayer(state, actor)) return 'not-player';
  // A new mission replaces the shared blueprint and the round's level: only a new round may do that.
  if (action.kind === 'mission') return 'phase';
  if (state.mode === 'roles') {
    if (action.kind === 'run') return holds(state.roles, actor, 'operator') ? undefined : 'role-operator';
    if (action.kind === 'history')
      return holds(state.roles, actor, 'mechanic') || holds(state.roles, actor, 'electrician')
        ? undefined
        : 'role-mechanic';
    for (const specialty of action.needed)
      if (!holds(state.roles, actor, specialty)) return ('role-' + specialty) as ModeNoticeCode;
    return;
  }
  const turn = state.turn;
  if (!turn) return 'phase';
  if (action.kind === 'run')
    return state.turnSettings.runPolicy === 'host' && actor !== state.host ? 'run-policy' : undefined;
  if (turnId !== undefined && turnId !== turn.turnId) return 'stale-turn';
  return actor === turn.active ? undefined : 'not-your-turn';
}

export function canControlRound(state: ModeState, actor: string | undefined) {
  return !!actor && actor === state.host;
}
