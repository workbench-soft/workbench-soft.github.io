import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { mission, part } from './machine-puzzle-builder.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { beginEventTick, recordPhysicsEvent } from './machine-physics-events.ts';

describe('W02 role aliases without declarations', () => {
  it('cannot satisfy an undeclared role by choosing a matching part ID', () => {
    const target = part('challenge-ball', 'ball', 400, 300);
    const source = part('role-ramp', 'ramp', 400, 340);
    const live = bodies({ parts: [target, source], links: [] });
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', source.id, target.id);
    const pattern = { type: 'contact' as const, sourceId: source.id, targetId: target.id };
    const { level } = mission(
      'Alias rejection',
      'Reject undeclared role aliases.',
      'Test fixture',
      [target],
      [
        {
          kind: 'deliver',
          id: target.id,
          x: target.x,
          y: target.y,
          evidence: { schemaVersion: 1, sequence: [pattern] },
        },
      ],
      { ramp: 1 },
      [source],
    );
    expect(evaluateLevelGoals(level, live)).toBe(false);
    level.evidenceRoles = [{ id: 'role-ramp', kind: 'ramp' }];
    expect(evaluateLevelGoals(level, live)).toBe(true);
  });
});
