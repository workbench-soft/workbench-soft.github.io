import type { ModeCommand } from '../src/shared/machine-mode-command.ts';
import { designHash } from '../src/shared/machine-mode-registry.ts';
import { canControlRound } from '../src/shared/machine-mode-policy.ts';
import { finishRound, joinPlayer, nextRound, selectMode, startRound } from '../src/shared/machine-mode-round.ts';
import type { ModeState } from '../src/shared/machine-mode-types.ts';
import { connectedIds, nowOf, playerId, resolveHost, type ModeContext } from './machine-mode-context.ts';
import { saveMode, type ModeRuntime, type ModeWorld } from './machine-mode-store.ts';
import { modeNotice, publishMode } from './machine-mode-publish.ts';
import { leaveWorlds, reconciled } from './machine-mode-reconcile.ts';

type Result = ModeState | 'host-only' | 'phase' | 'not-player' | 'not-ready' | undefined;

// A new lobby lists everyone in the room: players who arrived during free cooperation or
// watched a competition were never listed, and the client shows Ready only to listed players.
const lobby = (ctx: ModeContext, state: ModeState | undefined, now: number) =>
  !state || state.mode === 'free'
    ? state
    : [...connectedIds(ctx)].reduce((next, id) => joinPlayer(next, id, now), state);

function roundChange(ctx: ModeContext, runtime: ModeRuntime, ws: WebSocket, cmd: ModeCommand): Result {
  const now = nowOf(ctx);
  const actor = playerId(ctx, ws);
  let state = reconciled(ctx, runtime.state, now);
  // Free cooperation records no players, so ordinary rooms write nothing here.
  if (actor && (state.mode !== 'free' || cmd.t === 'mode-select')) state = joinPlayer(state, actor, now);
  const host = resolveHost(ctx, state);
  if (host !== state.host) state = { ...state, host };
  const level = ctx.session.record.level;
  const hosted = canControlRound(state, actor);
  switch (cmd.t) {
    case 'mode-sync':
      return state;
    case 'mode-select':
      if (!hosted) return 'host-only';
      return lobby(ctx, selectMode(state, cmd, level), now) ?? 'phase';
    case 'mode-ready':
      if (!actor || state.phase !== 'lobby') return actor ? 'phase' : 'not-player';
      return {
        ...state,
        players: state.players.map((p) => (p.participantId === actor ? { ...p, ready: cmd.ready } : p)),
      };
    case 'mode-start':
      if (!hosted) return 'host-only';
      if (state.phase !== 'lobby') return 'phase';
      return (
        startRound(
          { ...state, level, seed: 'level:' + level },
          now,
          connectedIds(ctx),
          designHash(ctx.session.record.design),
          ctx.session.record.rev,
        ) ?? 'not-ready'
      );
    case 'mode-end':
      if (!hosted) return 'host-only';
      if (state.phase !== 'playing' || state.mode === 'free') return 'phase';
      return finishRound(state.competition ? { ...state, competition: { ...state.competition, pending: [] } } : state);
    case 'mode-round':
      if (!hosted) return 'host-only';
      return lobby(ctx, nextRound(state, cmd.rematch, level), now) ?? 'phase';
  }
}

// Round commands: sync/join, host mode choice, ready, start, end, new round.
export async function handleRoundCommand(ctx: ModeContext, runtime: ModeRuntime, ws: WebSocket, cmd: ModeCommand) {
  const before = runtime.state;
  let result = roundChange(ctx, runtime, ws, cmd);
  if (cmd.t === 'mode-start' && typeof result === 'object' && ctx.session.sim.phase !== 'edit') {
    // A round starts from the design at rest: an earlier run or victory must not reach into it.
    const { record } = ctx.session;
    await ctx.session.resetTo({ ...record, rev: record.rev + 1, won: false }, undefined, { t: 'reset' });
    ctx.sendState?.();
    result = roundChange(ctx, runtime, ws, cmd);
  }
  if (typeof result === 'string') {
    modeNotice(ctx, ws, result);
    return;
  }
  if (!result) return;
  const worlds: Record<string, ModeWorld> = {};
  if (cmd.t === 'mode-start' && result.competition) {
    for (const c of result.competition.competitors)
      worlds[c.participantId] = { design: structuredClone(ctx.session.record.design), rev: c.worldRev };
  }
  if (result !== before) await saveMode(runtime, ctx.storage, result, worlds);
  const restored = await leaveWorlds(ctx, runtime);
  if (!restored && cmd.t === 'mode-sync' && result.mode === 'competition' && result.phase === 'finished')
    ctx.sendState?.(ws);
  if (cmd.t === 'mode-sync' && result === before) await publishMode(ctx, ws);
  else await publishMode(ctx);
}

export const ROUND_COMMANDS = new Set<ModeCommand['t']>([
  'mode-sync',
  'mode-select',
  'mode-ready',
  'mode-start',
  'mode-end',
  'mode-round',
]);
