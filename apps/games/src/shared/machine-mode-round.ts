import { autoAssign } from './machine-mode-roles.ts';
import { startTurns, joinTurnOrder } from './machine-mode-turns.ts';
import { standings } from './machine-mode-competition.ts';
import { AWAY_GRACE_MS, PLAYER_LIMIT, type ModeState, type Player } from './machine-mode-types.ts';
import type { ModeCommand } from './machine-mode-command.ts';

type Select = Extract<ModeCommand, { t: 'mode-select' }>;

// The host changes mode only before a round starts or after it finished.
export function selectMode(state: ModeState, cmd: Select, level: number): ModeState | undefined {
  if (state.mode !== 'free' && state.phase === 'playing') return;
  return {
    ...state,
    mode: cmd.mode,
    roundId: state.roundId + 1,
    phase: cmd.mode === 'free' ? 'playing' : 'lobby',
    level,
    seed: 'level:' + level,
    // Free cooperation has no roster and no host, so anyone may choose the next mode.
    players: cmd.mode === 'free' ? [] : state.players.map((p) => ({ ...p, ready: false })),
    host: cmd.mode === 'free' ? undefined : state.host,
    turnSettings: { turnSeconds: cmd.turnSeconds, runPolicy: cmd.runPolicy },
    competitionSettings: { buildSeconds: cmd.buildSeconds },
    roles: undefined,
    turn: undefined,
    competition: undefined,
    results: undefined,
  };
}

// Late joiners enter the lobby, a running role or turn round, or watch a
// running competition until the next round. Reconnects keep their place.
export function joinPlayer(state: ModeState, participantId: string, now: number): ModeState {
  const known = state.players.find((p) => p.participantId === participantId);
  if (known) {
    if (known.awayAt === undefined) return state;
    const players = state.players.map((p) => (p.participantId === participantId ? { ...p, awayAt: undefined } : p));
    return { ...state, players };
  }
  if (state.players.length >= PLAYER_LIMIT || (state.mode === 'competition' && state.phase === 'playing')) return state;
  const players = [...state.players, { participantId, ready: false, joined: now }];
  const turn = state.turn && state.phase === 'playing' ? joinTurnOrder(state.turn, participantId) : state.turn;
  return { ...state, players, turn };
}

export function markAway(state: ModeState, participantId: string, now: number): ModeState {
  const players = state.players.map((p) =>
    p.participantId === participantId && p.awayAt === undefined ? { ...p, awayAt: now } : p,
  );
  return { ...state, players };
}

export function startRound(
  state: ModeState,
  now: number,
  connected: ReadonlySet<string>,
  hash: string,
  roomRev: number,
): ModeState | undefined {
  if (state.phase !== 'lobby' || state.mode === 'free' || !state.host) return;
  // A ready player whose connection drops at this very moment keeps their place and returns into the round.
  const returning = (p: Player) => p.ready && now < (p.awayAt ?? now) + AWAY_GRACE_MS;
  const players = state.players.filter((p) => connected.has(p.participantId) || returning(p));
  if (!players.length || players.some((p) => !p.ready && p.participantId !== state.host)) return;
  const order = players.map((p) => p.participantId);
  const next: ModeState = { ...state, phase: 'playing', players, results: undefined };
  if (state.mode === 'roles') next.roles = autoAssign(order);
  if (state.mode === 'turns') next.turn = startTurns(order, state.turnSettings, now, hash);
  if (state.mode === 'competition') {
    const seconds = state.competitionSettings.buildSeconds;
    next.competition = {
      startRev: roomRev,
      startHash: hash,
      deadline: seconds > 0 ? now + seconds * 1000 : undefined,
      pending: [],
      competitors: order.map((id) => ({ participantId: id, status: 'building', worldRev: roomRev + 1, attempts: 0 })),
    };
  }
  return next;
}

export function finishRound(state: ModeState): ModeState {
  const results = state.competition ? standings(state.competition.competitors) : undefined;
  return { ...state, phase: 'finished', turn: undefined, results };
}

export function nextRound(state: ModeState, rematch: boolean, level: number): ModeState | undefined {
  if (state.phase !== 'finished') return;
  return {
    ...state,
    roundId: state.roundId + 1,
    phase: 'lobby',
    level: rematch ? state.level : level,
    seed: rematch ? state.seed : 'level:' + level,
    players: state.players.map((p) => ({ ...p, ready: false })),
    roles: undefined,
    turn: undefined,
    competition: undefined,
  };
}
