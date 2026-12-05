import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { mission, part } from './machine-puzzle-builder.ts';
import { resolveEvidenceRoles, validEvidenceRoles } from './machine-evidence-roles.ts';
import { beginEventTick, recordPhysicsEvent } from './machine-physics-events.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';

function fixture() {
  const level = mission('Two roles', 'Two roles', 'Two roles', [], [], { ball: 2 }, []).level;
  level.evidenceRoles = [
    { id: 'role-left', kind: 'ball', zone: { x: 100, y: 100, radius: 20 } },
    { id: 'role-right', kind: 'ball', zone: { x: 300, y: 100, radius: 20 } },
  ];
  return level;
}

const left = part('player-left', 'ball', 100, 100);
const right = part('player-right', 'ball', 300, 100);

describe('W02 multiple same-kind role placements', () => {
  it('binds distinct IDs independent of array order and subsequent motion', () => {
    const level = fixture();
    expect(validEvidenceRoles(level)).toBe(true);
    const live = bodies({ parts: [right, left], links: [] });
    const expected = new Map([
      ['role-left', left.id],
      ['role-right', right.id],
    ]);
    expect(resolveEvidenceRoles(level, live)).toEqual(expected);
    live[0].x = 100;
    live[1].x = 300;
    expect(resolveEvidenceRoles(level, live)).toEqual(expected);
  });

  it('fails closed for overlapping zones, missing pieces or duplicate placements', () => {
    const level = fixture();
    expect(resolveEvidenceRoles(level, [left])).toBeUndefined();
    expect(resolveEvidenceRoles(level, [left, { ...right, x: 100 }])).toBeUndefined();
    expect(resolveEvidenceRoles(level, [left, { ...right, id: left.id }])).toBeUndefined();
    level.evidenceRoles = [
      { id: 'role-left', kind: 'ball', zone: { x: 100, y: 100, radius: 20 } },
      { id: 'role-right', kind: 'ball', zone: { x: 120, y: 100, radius: 20 } },
    ];
    expect(validEvidenceRoles(level)).toBe(false);
  });

  it('does not allow the other same-kind body to satisfy a role-bound event after moving', () => {
    const level = fixture();
    level.goals = [
      {
        id: 'challenge-target',
        kind: 'deliver',
        x: 500,
        y: 500,
        evidence: {
          schemaVersion: 1,
          sequence: [{ type: 'contact', sourceId: 'role-left', targetId: 'challenge-target' }],
        },
      },
    ];
    const target = part('challenge-target', 'ball', 500, 500);
    const live = bodies({ parts: [left, right, target], links: [] });
    live[0].x = 300;
    live[1].x = 100;
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', right.id, target.id);
    expect(evaluateLevelGoals(level, live)).toBe(false);
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', left.id, target.id);
    expect(evaluateLevelGoals(level, live)).toBe(true);
  });
});
