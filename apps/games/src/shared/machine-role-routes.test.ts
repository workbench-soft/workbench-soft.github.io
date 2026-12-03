import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { bindRouteIds } from './machine-evidence-roles.ts';
import { part } from './machine-puzzle-builder.ts';
import type { Level } from './machine-level-types.ts';

const placed = part('5bd5339c-5001-4e79-9e66-a5233b2f8e01', 'beam', 400, 250);
const ball = part('challenge-ball', 'ball', 400, 100);
const other = part('challenge-other', 'beam', 700, 250);
const level: Level = {
  title: 'Role route',
  description: 'Use the placed beam rather than the existing beam.',
  parts: [ball, other],
  budget: 1,
  inventory: { beam: 1 },
  evidenceRoles: [{ id: 'role-beam', kind: 'beam' }],
  goals: [{ kind: 'deliver', id: ball.id, x: 400, y: 220, viaIds: ['role-beam'] }],
};

function simulate(design: Blueprint) {
  const live = bodies(design);
  for (let i = 0; i < 90; i++) step(live, design.links);
  return live;
}

describe('W02 role-bound interaction routes', () => {
  it('matches the placed instance rather than a same-kind locked mechanism', () => {
    expect(authoredMissionIssue({ level, solution: [{ ...placed, id: 'solution-beam' }] })).toBeUndefined();
    const live = simulate({ parts: [ball, placed, other], links: [] });
    expect(evaluateLevelGoals(level, live)).toBe(true);
    const bypass = simulate({
      parts: [ball, { ...placed, x: 700 }, { ...other, x: 400 }],
      links: [],
    });
    expect(evaluateLevelGoals(level, bypass)).toBe(false);
    expect(evaluateLevelGoals(level, bodies({ parts: [ball, placed, other], links: [] }))).toBe(false);
    const invalid = structuredClone(level);
    invalid.goals[0].viaIds = ['role-unknown'];
    expect(evaluateLevelGoals(invalid, live)).toBe(false);
    expect(authoredMissionIssue({ level: invalid, solution: [{ ...placed, id: 'solution-beam' }] })).toBe(
      'unknown locked route endpoint',
    );
  });

  it('requires the role-bound drive rather than another drive supplying the same rotation', () => {
    const drive = part(placed.id, 'gearDrive', 480, 300);
    const receiver = part('challenge-receiver', 'gearLarge', 560, 300);
    const alternate = part('challenge-drive', 'gearDrive', 640, 300);
    const powered: Level = {
      title: 'Powered role',
      description: 'Drive the receiver with the placed motor.',
      parts: [receiver, alternate],
      budget: 1,
      inventory: { gearDrive: 1 },
      transmissions: 1,
      evidenceRoles: [{ id: 'role-drive', kind: 'gearDrive' }],
      goals: [{ kind: 'spin', id: receiver.id, x: 560, y: 300, spin: -1.8, viaIds: ['role-drive'] }],
    };
    const parts = [receiver, alternate, drive];
    const actual = simulate({
      parts,
      links: [{ id: 'gear', type: 'gear', from: drive.id, to: receiver.id, length: 80 }],
    });
    expect(evaluateLevelGoals(powered, actual)).toBe(true);
    const bypass = simulate({
      parts,
      links: [{ id: 'gear', type: 'gear', from: alternate.id, to: receiver.id, length: 80 }],
    });
    expect(bypass[0].spin).toBeCloseTo(-2, 1);
    expect(evaluateLevelGoals(powered, bypass)).toBe(false);
  });

  it('preserves route order and rejects unbound or malformed selectors', () => {
    const roles = new Map([['role-beam', placed.id]]);
    expect(bindRouteIds(['challenge-other', 'role-beam'], roles)).toEqual([other.id, placed.id]);
    expect(bindRouteIds(['role-beam'], new Map())).toBeUndefined();
    expect(bindRouteIds(['role-beam'])).toBeUndefined();
    expect(bindRouteIds(Array(1), roles)).toBeUndefined();
    expect(bindRouteIds([other.id])).toEqual([other.id]);
  });
});
