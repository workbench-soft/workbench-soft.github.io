import type { ModeCommand } from '../src/shared/machine-mode-command.ts';
import type { ModeNoticeCode } from '../src/shared/machine-mode-notice.ts';
import { claimRole, requestRole, setRoles } from '../src/shared/machine-mode-roles.ts';
import { nextTurn } from '../src/shared/machine-mode-turns.ts';
import { designHash } from '../src/shared/machine-mode-registry.ts';
import { canControlRound, isPlayer } from '../src/shared/machine-mode-policy.ts';
import { updateCompetitor } from '../src/shared/machine-mode-competition.ts';
import type { CompetitorStatus, ModeState } from '../src/shared/machine-mode-types.ts';
import { connectedIds, nowOf, playerId, type ModeContext } from './machine-mode-context.ts';
import { saveMode, type ModeRuntime } from './machine-mode-store.ts';
import { modeNotice, publishMode } from './machine-mode-publish.ts';
import { reconcileMode, reconciled } from './machine-mode-reconcile.ts';
import { queueAttempt } from './machine-mode-attempts.ts';

const STATUS: Partial<Record<ModeCommand['t'], CompetitorStatus>> = {
  'comp-finish': 'finished',
  'comp-forfeit': 'forfeited',
};

function playChange(ctx: ModeContext, state: ModeState, actor: string, cmd: ModeCommand): ModeState | ModeNoticeCode {
  if (state.phase !== 'playing') return 'phase';
  if (cmd.t === 'role-set' || cmd.t === 'role-claim' || cmd.t === 'role-request') {
    if (state.mode !== 'roles' || !state.roles) return 'phase';
    if (cmd.t === 'role-set') {
      if (!canControlRound(state, actor)) return 'host-only';
      if (!isPlayer(state, cmd.participantId)) return 'not-player';
      return { ...state, roles: setRoles(state.roles, cmd.participantId, cmd.specialties) };
    }
    const roles =
      cmd.t === 'role-claim'
        ? claimRole(state.roles, actor, cmd.specialty, connectedIds(ctx))
        : requestRole(state.roles, actor, cmd.specialty);
    return roles ? { ...state, roles } : 'role-taken';
  }
  if (cmd.t === 'turn-pass') {
    const turn = state.turn;
    if (state.mode !== 'turns' || !turn) return 'phase';
    if (cmd.turnId !== turn.turnId) return 'stale-turn';
    if (turn.active !== actor) return 'not-your-turn';
    const hash = designHash(ctx.session.record.design);
    return { ...state, turn: nextTurn(turn, state.turnSettings, nowOf(ctx), hash, 'pass') };
  }
  const competition = state.competition;
  if (state.mode !== 'competition' || !competition) return 'phase';
  const entry = competition.competitors.find((c) => c.participantId === actor);
  if (!entry) return 'not-player';
  if (cmd.t === 'comp-share')
    return { ...state, competition: updateCompetitor(competition, actor, (c) => ({ ...c, shared: true })) };
  const status = STATUS[cmd.t];
  if (!status || entry.status === 'forfeited') return 'phase';
  return { ...state, competition: updateCompetitor(competition, actor, (c) => ({ ...c, status })) };
}

// Gameplay commands of a running round: roles, turn pass and competition.
export async function handlePlayCommand(ctx: ModeContext, runtime: ModeRuntime, ws: WebSocket, cmd: ModeCommand) {
  const actor = playerId(ctx, ws);
  if (!actor) return modeNotice(ctx, ws, 'not-player');
  if (cmd.t === 'mode-wake') {
    await reconcileMode(ctx, runtime);
    return;
  }
  if (cmd.t === 'comp-attempt') {
    // The build time may have run out with nobody's timer having said so yet.
    await reconcileMode(ctx, runtime);
    const code = await queueAttempt(ctx, runtime, actor);
    if (code) modeNotice(ctx, ws, code);
    return;
  }
  const next = playChange(ctx, reconciled(ctx, runtime.state, nowOf(ctx)), actor, cmd);
  if (typeof next === 'string') return modeNotice(ctx, ws, next);
  await saveMode(runtime, ctx.storage, next);
  if (!(await reconcileMode(ctx, runtime))) await publishMode(ctx);
}
