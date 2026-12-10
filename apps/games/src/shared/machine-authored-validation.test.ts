import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { mission, part } from './machine-puzzle-builder.ts';

const fixture = () =>
  mission(
    'Fixture',
    'Deliver the payload.',
    'Place a ramp.',
    [part('challenge-ball', 'ball', 100, 100)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 200, y: 200 }],
    { ramp: 1 },
    [part('solution-ramp', 'ramp', 150, 150)],
  );

describe('W02 authored mission contracts', () => {
  for (const [index, puzzle] of AUTHORED.entries()) {
    it('validates mission ' + authoredId(index) + ': ' + puzzle.level.title, () => {
      expect(authoredMissionIssue(puzzle)).toBeUndefined();
    });
  }

  it('rejects unknown and duplicate identities, invalid budgets and empty goals', () => {
    const base = fixture();
    expect(authoredMissionIssue(base)).toBeUndefined();
    expect(authoredMissionIssue({ ...base, level: { ...base.level, goals: [] } })).toBe('invalid goals');
    expect(authoredMissionIssue({ ...base, level: { ...base.level, budget: -1 } })).toBe('invalid part budget');
    const unknown = { ...base.level.goals[0], id: 'challenge-missing' };
    expect(authoredMissionIssue({ ...base, level: { ...base.level, goals: [unknown] } })).toBe(
      'unknown goal part challenge-missing',
    );
    const duplicate = { ...base, solution: [...base.solution, ...base.solution] };
    expect(authoredMissionIssue(duplicate)).toBe('invalid or duplicate solution- ID');
    expect(authoredMissionIssue({ ...base, solutionWires: [['solution-ramp', 'missing']] })).toBe(
      'invalid reference connection',
    );
  });

  it('validates locked reference adjustments without using placement budget', () => {
    const puzzle = AUTHORED.find(({ level }) => level.title === 'Tilt only')!;
    const [tilt] = puzzle.solution;
    expect(puzzle.level.budget).toBe(0);
    expect(authoredMissionIssue(puzzle)).toBeUndefined();
    expect(authoredMissionIssue({ ...puzzle, solution: [{ ...tilt, a: 1 }] })).toBe('invalid reference adjustment');
    expect(authoredMissionIssue({ ...puzzle, solution: [tilt, tilt] })).toBe('duplicate reference adjustment');
  });

  it('validates the independent rigid joint budget before accepting authored content', () => {
    const base = fixture();
    for (const welds of [-1, 0.5, 241, NaN, Infinity]) {
      expect(authoredMissionIssue({ ...base, level: { ...base.level, welds } })).toBe('invalid connection budget');
    }
    for (const welds of [0, 1, 240]) {
      expect(authoredMissionIssue({ ...base, level: { ...base.level, welds } })).toBeUndefined();
    }
  });

  it('requires evidence endpoints to be stable locked identities, not reference-only IDs', () => {
    const base = fixture();
    const goal = base.level.goals[0];
    goal.evidence = {
      schemaVersion: 1,
      sequence: [{ type: 'contact', sourceId: 'solution-ramp', targetId: 'challenge-ball' }],
    };
    expect(authoredMissionIssue(base)).toBe('evidence endpoint requires a locked part');
    base.level.parts.push(part('challenge-ramp', 'ramp', 150, 150));
    goal.evidence = {
      schemaVersion: 1,
      sequence: [{ type: 'contact', sourceId: 'challenge-ramp', targetId: 'challenge-ball' }],
    };
    expect(authoredMissionIssue(base)).toBeUndefined();
    goal.evidence = {
      schemaVersion: 1,
      sequence: [{ type: 'contact', sourceId: 'unknown', targetId: 'challenge-ball' }],
    };
    expect(authoredMissionIssue(base)).toBe('unknown evidence endpoint');
  });
});
