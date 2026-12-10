import {
  isCount,
  isRoundId,
  isTime,
  ROUND_PARTICIPANT_LIMIT,
  SPECIALIZATIONS,
  type CompetitorState,
  type RoomRound,
  type RoundResult,
  type Specialization,
  type TurnState,
} from './machine-room-round.ts';

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

function participants(value: unknown): value is Record<string, unknown> {
  if (!isObject(value)) return false;
  const ids = Object.keys(value);
  return ids.length > 0 && ids.length <= ROUND_PARTICIPANT_LIMIT && ids.every(isRoundId);
}

export function isRoundResult(value: unknown): value is RoundResult {
  return (
    isObject(value) &&
    isRoundId(value.runId) &&
    isCount(value.tick) &&
    isCount(value.parts) &&
    isCount(value.rev) &&
    isTime(value.at)
  );
}

export function isSpecializations(value: unknown): value is Record<string, Specialization[]> {
  if (!participants(value)) return false;
  const roles = Object.values(value);
  if (
    !roles.every(
      (list) =>
        Array.isArray(list) &&
        list.length > 0 &&
        new Set(list).size === list.length &&
        list.every((role) => SPECIALIZATIONS.includes(role as Specialization)),
    )
  )
    return false;
  // A missing role must never block the mission: every specialization is held.
  return SPECIALIZATIONS.every((role) => roles.some((list) => (list as string[]).includes(role)));
}

export function isTurnState(value: unknown): value is TurnState {
  if (!isObject(value) || !Array.isArray(value.order)) return false;
  const { order, active, turnId, deadline, remainingMs } = value;
  return (
    order.length > 0 &&
    order.length <= ROUND_PARTICIPANT_LIMIT &&
    order.every(isRoundId) &&
    new Set(order).size === order.length &&
    order.includes(active as string) &&
    isRoundId(turnId) &&
    (deadline === null || isTime(deadline)) &&
    (remainingMs === null || isCount(remainingMs)) &&
    (deadline === null || remainingMs === null)
  );
}

export function isCompetitors(value: unknown): value is Record<string, CompetitorState> {
  return (
    participants(value) &&
    Object.values(value).every(
      (entry) =>
        isObject(entry) &&
        isCount(entry.rev) &&
        isCount(entry.attempts) &&
        (entry.result === null || isRoundResult(entry.result)) &&
        typeof entry.finished === 'boolean',
    )
  );
}

// Mode state must match the mode exactly; a free round carries none.
export function validModeState(round: Pick<RoomRound, 'mode' | 'specializations' | 'turn' | 'competitors'>) {
  const { mode, specializations, turn, competitors } = round;
  const has = [specializations !== undefined, turn !== undefined, competitors !== undefined];
  const expected = [mode === 'specialized-coop', mode === 'turn-coop', mode === 'competition'];
  if (has.some((value, index) => value !== expected[index])) return false;
  if (specializations !== undefined) return isSpecializations(specializations);
  if (turn !== undefined) return isTurnState(turn);
  if (competitors !== undefined) return isCompetitors(competitors) && Object.keys(competitors).length >= 2;
  return true;
}
