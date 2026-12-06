import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { contacted } from './machine-contacts.ts';
import { contactedRouteIds, validRouteIds } from './machine-route-identity.ts';
import { drivenThrough, drivenThroughIds } from './machine-transmission-evidence.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import type { Level } from './machine-level-types.ts';

const design: Blueprint = {
  parts: [
    { id: 'challenge-ball', kind: 'ball', x: 400, y: 100, a: 0 },
    { id: 'challenge-near', kind: 'beam', x: 400, y: 250, a: 0 },
    { id: 'challenge-far', kind: 'beam', x: 700, y: 250, a: 0 },
  ],
  links: [],
};

describe('W02 exact route identity', () => {
  it('distinguishes same-kind physical contacts without changing legacy goals', () => {
    const live = bodies(design);
    for (let i = 0; i < 90; i++) step(live, []);
    expect(contacted(live, 'challenge-ball', 'beam')).toBe(true);
    expect(contactedRouteIds(live, 'challenge-ball', ['challenge-near'])).toBe(true);
    expect(contactedRouteIds(live, 'challenge-ball', ['challenge-far'])).toBe(false);
    expect(contactedRouteIds(bodies(design), 'challenge-ball', ['challenge-near'])).toBe(false);
    const level: Level = {
      title: 'Exact contact',
      description: 'Use the named platform.',
      budget: 0,
      parts: design.parts,
      goals: [{ kind: 'deliver', id: 'challenge-ball', x: 400, y: 220, viaIds: ['challenge-near'] }],
    };
    expect(evaluateLevelGoals(level, live)).toBe(true);
    level.goals[0].viaIds = ['challenge-far'];
    expect(evaluateLevelGoals(level, live)).toBe(false);
    expect(authoredMissionIssue({ level, solution: [] })).toBeUndefined();
    level.goals[0].viaIds = ['solution-unplaced'];
    expect(authoredMissionIssue({ level, solution: [] })).toContain('unknown locked route endpoint');
  });

  it('distinguishes connected and disconnected drives of the same kind', () => {
    const blueprint: Blueprint = {
      parts: [
        { id: 'drive', kind: 'gearDrive', x: 400, y: 300, a: 0 },
        { id: 'receiver', kind: 'gearSmall', x: 456, y: 300, a: 0 },
        { id: 'other', kind: 'gearDrive', x: 700, y: 300, a: 0 },
      ],
      links: [{ id: 'gear', type: 'gear', from: 'drive', to: 'receiver', length: 56 }],
    };
    const live = bodies(blueprint);
    step(live, blueprint.links);
    expect(drivenThrough(live, 'receiver', 'gearDrive')).toBe(true);
    expect(drivenThroughIds(live, 'receiver', ['drive'])).toBe(true);
    expect(drivenThroughIds(live, 'receiver', ['other'])).toBe(false);
  });

  it('rejects malformed and oversized route identities', () => {
    for (const value of [null, [], ['bad:id'], Array(2), Array(33).fill('part')]) {
      expect(validRouteIds(value)).toBe(false);
    }
  });
});
