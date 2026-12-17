import { designHash } from '../src/shared/machine-mode-registry.ts';
import { committedTurn, dueTurnEnd, nextTurn } from '../src/shared/machine-mode-turns.ts';
import { roundOver } from '../src/shared/machine-mode-competition.ts';
import { finishRound, markAway } from '../src/shared/machine-mode-round.ts';
import type { ModeState } from '../src/shared/machine-mode-types.ts';
import { connectedIds, nowOf, resolveHost, runtimeOf, type ModeContext } from './machine-mode-context.ts';
import { saveMode, type ModeRuntime } from './machine-mode-store.ts';
import { publishMode } from './machine-mode-publish.ts';

// Derive every server-clock and committed-design consequence from durable
// facts. Running it again after a crash or restart gives the same single
// turn advance or round end (PRG-S09).
export function reconciled(ctx: ModeContext, state: ModeState, now: number): ModeState {
  if (state.mode === 'free') return state;
  let next = state;
  const host = resolveHost(ctx, next);
  if (host !== next.host) next = { ...next, host };
  const connected = connectedIds(ctx);
  for (const player of next.players)
    if (!connected.has(player.participantId) && player.awayAt === undefined && next.phase === 'playing')
      next = markAway(next, player.participantId, now);
  if (next.phase !== 'playing') return next;
  if (next.mode === 'turns' && next.turn) {
    const hash = designHash(ctx.session.record.design);
    if (committedTurn(next.turn, hash))
      next = { ...next, turn: nextTurn(next.turn, next.turnSettings, now, hash, 'commit') };
    const awayAt = next.players.find((p) => p.participantId === next.turn?.active)?.awayAt;
    const end = next.turn && dueTurnEnd(next.turn, now, awayAt);
    if (next.turn && end) next = { ...next, turn: nextTurn(next.turn, next.turnSettings, now, hash, end) };
  }
  if (next.mode === 'competition' && next.competition && roundOver(next.competition, now)) next = finishRound(next);
  return next;
}

// After a competition the shared room must outrank every world revision so
// each client returns from its own world to the room view.
async function leaveWorlds(ctx: ModeContext, runtime: ModeRuntime) {
  const { state, worlds } = runtime;
  if (state.mode !== 'competition' || state.phase !== 'finished' || !state.competition) return false;
  const top = Math.max(
    0,
    ...state.competition.competitors.map((c) => Math.max(c.worldRev, worlds.get(c.participantId)?.rev ?? 0)),
  );
  const record = ctx.session.record;
  if (record.rev > top) return false;
  if (top >= Number.MAX_SAFE_INTEGER) throw Error('world-revision-exhausted');
  await ctx.session.resetTo({ ...record, rev: top + 1 });
  ctx.sendState?.();
  return true;
}

export async function reconcileMode(ctx: ModeContext, runtime?: ModeRuntime): Promise<boolean> {
  const current = runtime ?? (await runtimeOf(ctx));
  const before = current.state;
  const next = reconciled(ctx, before, nowOf(ctx));
  if (next !== before) await saveMode(current, ctx.storage, next);
  const restored = await leaveWorlds(ctx, current);
  if (next === before && !restored) return false;
  await publishMode(ctx);
  return true;
}

export { leaveWorlds };
