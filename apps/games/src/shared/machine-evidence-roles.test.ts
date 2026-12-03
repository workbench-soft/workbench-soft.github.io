import { describe, expect, it } from 'vitest';
import { bindGoalEvidence, resolveEvidenceRoles, validEvidenceRoles } from './machine-evidence-roles.ts';
import { mission, part } from './machine-puzzle-builder.ts';
import type { GoalEvidence } from './machine-goal-evidence.ts';

const fixture = () => {
  const puzzle = mission('Roles', 'Roles', 'Roles', [], [], { ramp: 1, ball: 1 }, []);
  puzzle.level.evidenceRoles = [{ id: 'role-ramp', kind: 'ramp' }];
  return puzzle.level;
};

describe('W02 evidence role validation', () => {
  it('rejects invalid declarations and ambiguous instances', () => {
    const level = fixture();
    const ramp = part('player-a', 'ramp', 100, 100);
    expect(validEvidenceRoles(level)).toBe(true);
    expect(resolveEvidenceRoles(level, [ramp])?.get('role-ramp')).toBe('player-a');
    expect(resolveEvidenceRoles(level, [])).toBeUndefined();
    expect(resolveEvidenceRoles(level, [{ ...ramp, id: 'challenge-ramp' }])).toBeUndefined();
    expect(resolveEvidenceRoles(level, [ramp, { ...ramp, id: 'player-b' }])).toBeUndefined();
    expect(resolveEvidenceRoles(level, [ramp, part('player-a', 'ball', 200, 100)])).toBeUndefined();
    level.inventory = { ramp: 2 };
    expect(validEvidenceRoles(level)).toBe(false);
    level.inventory = { ramp: 1 };
    level.evidenceRoles = [
      { id: 'role-ramp', kind: 'ramp' },
      { id: 'role-other', kind: 'ramp' },
    ];
    expect(validEvidenceRoles(level)).toBe(false);
  });

  it('binds forbidden evidence as well as every alternative and fails on unknown roles', () => {
    const contact = (sourceId: string) => ({ type: 'contact' as const, sourceId, targetId: 'challenge-ball' });
    const rule: GoalEvidence = {
      schemaVersion: 1,
      alternatives: [[contact('role-ramp')], [contact('challenge-wall')]],
      forbidden: [contact('role-ramp')],
    };
    const roles = new Map([['role-ramp', 'player-a']]);
    expect(bindGoalEvidence(rule, roles)).toEqual({
      schemaVersion: 1,
      alternatives: [[contact('player-a')], [contact('challenge-wall')]],
      forbidden: [contact('player-a')],
    });
    expect(bindGoalEvidence(rule, new Map())).toBeUndefined();
  });
});
