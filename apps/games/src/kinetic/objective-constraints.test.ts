import { describe, expect, it } from 'vitest';
import { getLevel } from '../shared/machine-levels.ts';
import { objectiveConstraints } from './objective-constraints.ts';
import { objectiveEvent } from './objective-event-model.ts';
import type { Level } from '../shared/machine-level-types.ts';

const level: Level = {
  title: 'Signals',
  description: 'Signals',
  budget: 1,
  goals: [],
  parts: [
    { id: 'challenge-source', kind: 'manualSwitch', x: 100, y: 100, a: 0 },
    { id: 'challenge-wheel', kind: 'switchedWheel', x: 500, y: 100, a: 0 },
  ],
  evidenceRoles: [{ id: 'role-timer', kind: 'timer' }],
};
describe('Visible objective constraints', () => {
  it('shows signed speed and direction, upward motion, speed cap and default tolerances', () => {
    expect(
      objectiveConstraints(level, { id: 'challenge-wheel', kind: 'spin', x: 0, y: 0, spin: -3.8 }).rules,
    ).toContain('Rotation ≤ -3.8 rad/s (counterclockwise).');
    expect(objectiveConstraints(level, { id: 'challenge-wheel', kind: 'spin', x: 0, y: 0, spin: 1.8 }).rules).toContain(
      'Rotation ≥ 1.8 rad/s (clockwise).',
    );
    const mission = getLevel(-3)!;
    const rules = objectiveConstraints(mission, { ...mission.goals[0], maxSpeed: 40 }).rules;
    expect(rules).toContain('Pass the receiver moving upward faster than 20 px/s.');
    expect(rules).toContain('Total speed ≤ 40 px/s.');
    expect(rules.some((rule) => rule.includes('±45 px horizontally and ±28 px vertically'))).toBe(true);
  });

  it('names real components and ports and explains exact start, delay and closed durations', () => {
    const text = objectiveEvent(level, {
      type: 'signal-high',
      sourceId: 'challenge-source',
      targetId: 'role-timer',
      sourcePort: 'signal-out',
      targetPort: 'signal-in',
      minTick: 60,
      maxTick: 60,
      minDelay: 6,
      maxDelay: 12,
      minDuration: 3,
      maxDuration: 6,
    });
    expect(text).toContain('Manual switch');
    expect(text).toContain('signal input');
    expect(text).toContain('start 60 ticks (1 s) after the run begins');
    expect(text).toContain('start 6–12 ticks (0.1 s–0.2 s) after the previous event starts');
    expect(text).toContain('lasts 3–6 ticks (0.05 s–0.1 s) and must end');
    expect(text).not.toMatch(/challenge-|role-|solution-/);
  });

  it('exposes alternative and forbidden event routes independently of goals being completed', () => {
    const event = {
      type: 'signal-low' as const,
      sourceId: 'challenge-source',
      targetId: 'role-timer',
      sourcePort: 'signal-out' as const,
      targetPort: 'signal-in' as const,
      minDuration: 12,
    };
    const result = objectiveConstraints(level, {
      id: 'challenge-wheel',
      kind: 'stop',
      x: 0,
      y: 0,
      evidence: {
        schemaVersion: 1,
        alternatives: [[event], [{ ...event, type: 'signal-high' }]],
        forbidden: [{ ...event, minTick: 1, maxTick: 3 }],
      },
    });
    expect(result.routes).toHaveLength(2);
    expect(result.forbidden).toHaveLength(1);
    expect(result.forbidden[0]).toContain('LOW signal');
    expect(result.routes[0][0]).toContain('at least 12 ticks (0.2 s)');
  });
});
