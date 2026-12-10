import {
  MODE_IDS,
  MODE_STATE_VERSION,
  PLAYER_LIMIT,
  freeMode,
  type ModeState,
  type Player,
} from './machine-mode-types.ts';
import { validSpecialties, isSpecialty } from './machine-mode-roles.ts';
import { count, id, isCompetitionState, object, time } from './machine-mode-guards.ts';

const player = (p: unknown): p is Player =>
  object(p) && id(p.participantId) && typeof p.ready === 'boolean' && time(p.joined) && time(p.awayAt);

function validRoles(roles: unknown) {
  if (roles === undefined) return true;
  if (!object(roles) || !object(roles.assignments) || !Array.isArray(roles.requests)) return false;
  return (
    Object.entries(roles.assignments).every(([key, held]) => id(key) && validSpecialties(held)) &&
    roles.requests.every((r) => object(r) && id(r.participantId) && isSpecialty(r.specialty))
  );
}

function validTurn(turn: unknown) {
  if (turn === undefined) return true;
  return (
    object(turn) &&
    count(turn.turnId) &&
    Array.isArray(turn.order) &&
    turn.order.length > 0 &&
    turn.order.every(id) &&
    id(turn.active) &&
    turn.order.includes(turn.active) &&
    time(turn.startedAt) &&
    time(turn.deadline) &&
    typeof turn.baseHash === 'string'
  );
}

export function isModeState(value: unknown): value is ModeState {
  return (
    object(value) &&
    value.v === MODE_STATE_VERSION &&
    MODE_IDS.includes(value.mode as never) &&
    count(value.roundId) &&
    ['lobby', 'playing', 'finished'].includes(value.phase as string) &&
    Number.isSafeInteger(value.level) &&
    typeof value.seed === 'string' &&
    (value.host === undefined || id(value.host)) &&
    Array.isArray(value.players) &&
    value.players.length <= PLAYER_LIMIT &&
    value.players.every(player) &&
    validRoles(value.roles) &&
    object(value.turnSettings) &&
    object(value.competitionSettings) &&
    validTurn(value.turn) &&
    (value.competition === undefined || isCompetitionState(value.competition))
  );
}

// Rooms saved before modes existed, and unreadable mode records, recover as
// free cooperation so the shared design always stays reachable.
export function decodeModeState(value: unknown, level: number): ModeState {
  return isModeState(value) ? value : freeMode(level);
}
