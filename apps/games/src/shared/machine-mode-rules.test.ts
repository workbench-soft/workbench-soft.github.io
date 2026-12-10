import { describe, expect, it } from 'vitest';
import { authorizeAction } from './machine-mode-policy.ts';
import { autoAssign, claimRole, requestRole, setRoles, uncovered } from './machine-mode-roles.ts';
import {
  changeSpecialties,
  designHash,
  kindSpecialty,
  linkSpecialty,
  SPECIALTY_REGISTRY,
} from './machine-mode-registry.ts';
import { dueTurnEnd, nextTurn, startTurns, committedTurn } from './machine-mode-turns.ts';
import { joinPlayer, selectMode, startRound } from './machine-mode-round.ts';
import { decodeModeState } from './machine-mode-state.ts';
import { freeMode, type ModeState, type Specialty } from './machine-mode-types.ts';
import type { Blueprint } from './machine.ts';

const [a, b, c] = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
const select = { t: 'mode-select', turnSeconds: 0, runPolicy: 'everyone', buildSeconds: 0 } as const;

function round(mode: 'roles' | 'turns', ids = [a, b, c]): ModeState {
  let state = selectMode(freeMode(-1), { ...select, mode }, -1)!;
  for (const id of ids) state = joinPlayer(state, id, 1);
  state = { ...state, host: a, players: state.players.map((p) => ({ ...p, ready: true })) };
  return startRound(state, 10, new Set(ids), 'h0', 3)!;
}

describe('N06 specialty registry', () => {
  it('classifies kinds and links from catalogue data', () => {
    expect(kindSpecialty('ball')).toBe('mechanic');
    expect(kindSpecialty('sensor')).toBe('electrician');
    expect(linkSpecialty({ type: 'wire' })).toBe('electrician');
    expect(linkSpecialty({ type: 'gear' })).toBe('mechanic');
    expect(Object.keys(SPECIALTY_REGISTRY).length).toBeGreaterThan(40);
  });
  it('derives needed specialties from a blueprint difference', () => {
    const before: Blueprint = { parts: [{ id: 's', kind: 'sensor', x: 0, y: 0, a: 0 }], links: [] };
    const after: Blueprint = {
      parts: [...before.parts, { id: 'w', kind: 'wheel', x: 1, y: 1, a: 0 }],
      links: [{ id: 'l', from: 's', to: 'w', length: 1, type: 'wire' }],
    };
    expect([...changeSpecialties(before, after)].toSorted()).toEqual(['electrician', 'mechanic']);
    expect(designHash(before)).not.toBe(designHash(after));
  });
  it('combines roles for small teams and lets an uncovered role be claimed', () => {
    expect(autoAssign([a]).assignments[a]).toEqual(['mechanic', 'electrician', 'operator']);
    const roles = autoAssign([a, b]);
    expect(uncovered(roles, new Set([b]))).toEqual(['mechanic', 'operator']);
    expect(claimRole(roles, b, 'mechanic', new Set([a, b]))).toBeUndefined();
    expect(claimRole(roles, b, 'mechanic', new Set([b]))?.assignments[b]).toContain('mechanic');
    const requested = requestRole(roles, b, 'operator')!;
    expect(setRoles(requested, b, ['operator']).requests).toEqual([]);
  });
  it('denies another specialty and viewers', () => {
    const state = round('roles');
    const run = { kind: 'run' } as const;
    expect(authorizeAction(state, a, { kind: 'design', needed: new Set(['mechanic']) })).toBeUndefined();
    expect(authorizeAction(state, a, { kind: 'design', needed: new Set(['electrician']) })).toBe('role-electrician');
    expect(authorizeAction(state, c, run)).toBeUndefined();
    expect(authorizeAction(state, b, run)).toBe('role-operator');
    expect(authorizeAction(state, crypto.randomUUID(), run)).toBe('not-player');
  });
});

describe('N07 turns', () => {
  it('permits only the active player and the current turn id', () => {
    const state = round('turns');
    const design = { kind: 'design' as const, needed: new Set<Specialty>() };
    expect(authorizeAction(state, a, design, 1)).toBeUndefined();
    expect(authorizeAction(state, b, design)).toBe('not-your-turn');
    expect(authorizeAction(state, a, design, 0)).toBe('stale-turn');
    expect(authorizeAction(state, b, { kind: 'run' })).toBeUndefined();
  });
  it('advances once per commit, pass, expiry or absence', () => {
    const settings = { turnSeconds: 30, runPolicy: 'host' } as const;
    const turn = startTurns([a, b], settings, 0, 'h0');
    expect(committedTurn(turn, 'h0')).toBe(false);
    expect(committedTurn(turn, 'h1')).toBe(true);
    const next = nextTurn(turn, settings, 5, 'h1', 'commit');
    expect([next.active, next.turnId, next.deadline]).toEqual([b, 2, 30005]);
    expect(dueTurnEnd(next, 30004)).toBeUndefined();
    expect(dueTurnEnd(next, 30005)).toBe('expired');
    expect(dueTurnEnd(startTurns([a], { ...settings, turnSeconds: 0 }, 0, 'h'), 40_000, 5_000)).toBe('away');
    expect(nextTurn(next, settings, 9, 'h1', 'pass').active).toBe(a);
  });
});

describe('mode records', () => {
  it('migrates missing or invalid records to free cooperation', () => {
    expect(decodeModeState(undefined, -2).mode).toBe('free');
    expect(decodeModeState({ v: 1, mode: 'turns' }, -1)).toEqual(freeMode(-1));
    const state = round('turns');
    expect(decodeModeState(structuredClone(state), -1)).toEqual(state);
  });
  it('keeps the place of a reconnecting player and blocks mode changes mid-round', () => {
    const state = round('turns');
    expect(joinPlayer(state, a, 99).players).toHaveLength(3);
    expect(joinPlayer(state, crypto.randomUUID(), 99).turn?.order).toHaveLength(4);
    expect(selectMode(state, { ...select, mode: 'free' }, -1)).toBeUndefined();
  });
});
