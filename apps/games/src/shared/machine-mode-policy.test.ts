import { describe, expect, it } from 'vitest';
import { authorizeAction, type ModeAction } from './machine-mode-policy.ts';
import { freeMode, type ModeState, type Specialty } from './machine-mode-types.ts';

const player = (participantId: string) => ({ participantId, ready: true, joined: 0 });
const state = (patch: Partial<ModeState>): ModeState => ({
  ...freeMode(3),
  host: 'host',
  players: ['host', 'mech', 'wire', 'run'].map(player),
  ...patch,
});
const roles = state({
  mode: 'roles',
  roles: { assignments: { mech: ['mechanic'], wire: ['electrician'], run: ['operator'] }, requests: [] },
});
const turn = { turnId: 7, order: ['host', 'mech'], active: 'mech', startedAt: 0, baseHash: 'x' };
const turns = state({ mode: 'turns', turn });
const design = (...needed: Specialty[]): ModeAction => ({ kind: 'design', needed: new Set(needed) });
const [run, history, mission] = (['run', 'history', 'mission'] as const).map((kind) => ({ kind }) as ModeAction);

describe('Game mode authority', () => {
  it('allows everything in free cooperation, also to a guest', () => {
    for (const action of [run, history, mission, design('mechanic')])
      expect(authorizeAction(state({}), undefined, action)).toBeUndefined();
  });

  it.each([
    ['mech', design('mechanic'), undefined],
    ['mech', design('mechanic', 'electrician'), 'role-electrician'],
    ['wire', design('mechanic'), 'role-mechanic'],
    ['mech', history, undefined],
    ['wire', history, undefined],
    ['run', history, 'role-mechanic'],
    ['run', run, undefined],
    ['mech', run, 'role-operator'],
    ['stranger', design(), 'not-player'],
    [undefined, run, 'not-player'],
    ['host', mission, 'phase'],
  ] as const)('answers %s in specialist roles', (actor, action, answer) => {
    expect(authorizeAction(roles, actor, action)).toBe(answer);
  });

  it('lets only the active player build, and only in the current turn', () => {
    expect(authorizeAction(turns, 'mech', design(), 7)).toBeUndefined();
    expect(authorizeAction(turns, 'mech', design())).toBeUndefined();
    expect(authorizeAction(turns, 'mech', design(), 6)).toBe('stale-turn');
    expect(authorizeAction(turns, 'host', design(), 7)).toBe('not-your-turn');
    expect(authorizeAction({ ...turns, turn: undefined }, 'mech', design())).toBe('phase');
  });

  it('keeps Run with the host when the round says so', () => {
    expect(authorizeAction(turns, 'mech', run)).toBeUndefined();
    const hostRuns = { ...turns, turnSettings: { turnSeconds: 0, runPolicy: 'host' as const } };
    expect(authorizeAction(hostRuns, 'mech', run)).toBe('run-policy');
    expect(authorizeAction(hostRuns, 'host', run)).toBeUndefined();
  });

  it('gives the mission of the lobby to the host alone and locks a competition', () => {
    for (const mode of ['roles', 'turns', 'competition'] as const) {
      const lobby = state({ mode, phase: 'lobby' });
      expect(authorizeAction(lobby, 'host', mission)).toBeUndefined();
      expect(authorizeAction(lobby, 'mech', mission)).toBe('phase');
      expect(authorizeAction(lobby, 'host', run)).toBe('phase');
    }
    expect(authorizeAction(state({ mode: 'competition' }), 'host', design())).toBe('competition-locked');
  });
});
