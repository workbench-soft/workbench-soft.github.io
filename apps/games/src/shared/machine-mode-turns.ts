import {
  AWAY_GRACE_MS,
  type ModeState,
  type TurnEnd,
  type TurnSettings,
  type TurnState,
} from './machine-mode-types.ts';

function deadline(settings: TurnSettings, now: number) {
  return settings.turnSeconds > 0 ? now + settings.turnSeconds * 1000 : undefined;
}

export function startTurns(order: readonly string[], settings: TurnSettings, now: number, hash: string): TurnState {
  if (!order.length) throw new Error('turn-order-empty');
  return {
    turnId: 1,
    order: [...order],
    active: order[0],
    startedAt: now,
    deadline: deadline(settings, now),
    baseHash: hash,
  };
}

// Hand the turn to the next player in the fixed order. The caller commits the
// new state atomically with (or recovers it from) the design it settles.
export function nextTurn(turn: TurnState, settings: TurnSettings, now: number, hash: string, end: TurnEnd): TurnState {
  const index = turn.order.indexOf(turn.active);
  const active = turn.order[(index + 1) % turn.order.length] ?? turn.order[0];
  return {
    ...turn,
    turnId: turn.turnId + 1,
    active,
    startedAt: now,
    deadline: deadline(settings, now),
    baseHash: hash,
    last: end,
  };
}

// Server-clock expiry: an optional turn limit, or the grace period of an
// active player who disconnected. Neither changes the project.
export function dueTurnEnd(turn: TurnState, now: number, awayAt?: number): TurnEnd | undefined {
  if (turn.deadline !== undefined && now >= turn.deadline) return 'expired';
  if (awayAt !== undefined && now >= Math.max(awayAt, turn.startedAt) + AWAY_GRACE_MS) return 'away';
}

export function turnWake(turn: TurnState, awayAt?: number): number | undefined {
  const away = awayAt === undefined ? undefined : Math.max(awayAt, turn.startedAt) + AWAY_GRACE_MS;
  if (turn.deadline === undefined) return away;
  return away === undefined ? turn.deadline : Math.min(away, turn.deadline);
}

/** When an absent host's place passes on. A reload or a server restart takes far less. */
export function hostWake(state: Pick<ModeState, 'host' | 'players'>): number | undefined {
  const awayAt = state.players.find((p) => p.participantId === state.host)?.awayAt;
  return awayAt === undefined ? undefined : awayAt + AWAY_GRACE_MS;
}

export function joinTurnOrder(turn: TurnState, participantId: string): TurnState {
  return turn.order.includes(participantId) ? turn : { ...turn, order: [...turn.order, participantId] };
}

// A committed design difference consumes the turn; rejected, duplicate and
// view-only commands leave the hash and therefore the turn unchanged.
export function committedTurn(turn: TurnState, hash: string) {
  return turn.baseHash !== hash;
}
