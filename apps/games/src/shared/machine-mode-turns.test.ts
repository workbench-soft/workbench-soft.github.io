import { describe, expect, it } from 'vitest';
import { claimRole, requestRole } from './machine-mode-roles.ts';
import { dueTurnEnd, joinTurnOrder, nextTurn, startTurns, turnWake } from './machine-mode-turns.ts';
import { AWAY_GRACE_MS, type RoleState } from './machine-mode-types.ts';

const timed = { turnSeconds: 30, runPolicy: 'everyone' as const };
const open = { ...timed, turnSeconds: 0 };

describe('Turn order and clock', () => {
  it('goes round in a fixed order and joins late players once, at the end', () => {
    expect(() => startTurns([], timed, 0, 'a')).toThrow('turn-order-empty');
    let turn = joinTurnOrder(startTurns(['a', 'b'], timed, 1000, 'one'), 'c');
    expect(joinTurnOrder(turn, 'c')).toBe(turn);
    const seen = [turn.active];
    for (let index = 0; index < 3; index++) seen.push((turn = nextTurn(turn, timed, 2000, 'two', 'pass')).active);
    expect(seen).toEqual(['a', 'b', 'c', 'a']);
    expect(turn).toMatchObject({ turnId: 4, deadline: 32_000, baseHash: 'two', last: 'pass' });
  });

  it('wakes at the earlier of the time limit and the grace of an absent player', () => {
    const turn = startTurns(['a'], timed, 1000, 'one');
    expect(turnWake(turn)).toBe(31_000);
    expect(turnWake(turn, 0)).toBe(31_000);
    expect(turnWake(turn, 5000)).toBe(31_000);
    const endless = startTurns(['a'], open, 1000, 'one');
    expect([turnWake(endless), turnWake(endless, 5000)]).toEqual([undefined, 5000 + AWAY_GRACE_MS]);
    expect(turnWake(startTurns(['a'], { ...timed, turnSeconds: 120 }, 1000, 'one'), 5000)).toBe(5000 + AWAY_GRACE_MS);
  });

  it('ends a turn exactly at its limit, never before', () => {
    const turn = startTurns(['a'], timed, 1000, 'one');
    expect([dueTurnEnd(turn, 30_999), dueTurnEnd(turn, 31_000)]).toEqual([undefined, 'expired']);
    const endless = startTurns(['a'], open, 1000, 'one');
    expect(dueTurnEnd(endless, 5000 + AWAY_GRACE_MS - 1, 5000)).toBeUndefined();
    expect(dueTurnEnd(endless, 5000 + AWAY_GRACE_MS, 5000)).toBe('away');
  });
});

describe('Role requests', () => {
  const roles: RoleState = { assignments: { a: ['mechanic'] }, requests: [] };

  it('keeps one request for each player and role, at most 24', () => {
    expect(requestRole(roles, 'a', 'mechanic')).toBeUndefined();
    const once = requestRole(roles, 'b', 'mechanic')!;
    expect(requestRole(once, 'b', 'mechanic')).toBeUndefined();
    expect(requestRole(once, 'b', 'operator')!.requests).toHaveLength(2);
    expect(requestRole(once, 'c', 'mechanic')!.requests).toHaveLength(2);
    const requests = Array.from({ length: 24 }, (_, index) => ({ participantId: `p${index}`, specialty: 'operator' }));
    expect(requestRole({ ...roles, requests } as RoleState, 'b', 'mechanic')).toBeUndefined();
  });

  it('hands a free role to a newcomer and refuses one that a connected player holds', () => {
    const connected = new Set(['a', 'b']);
    expect(claimRole(roles, 'b', 'mechanic', connected)).toBeUndefined();
    expect(claimRole(roles, 'b', 'operator', connected)!.assignments).toEqual({ a: ['mechanic'], b: ['operator'] });
    expect(claimRole(roles, 'b', 'mechanic', new Set(['b']))!.assignments.b).toEqual(['mechanic']);
  });
});
