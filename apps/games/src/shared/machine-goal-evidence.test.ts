import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import {
  EVIDENCE_RULE_LIMIT,
  isGoalEvidence,
  matchesGoalEvidence,
  type GoalEvidence,
} from './machine-goal-evidence.ts';
import { beginEventTick, recordPhysicsEvent, type PhysicsEvent } from './machine-physics-events.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { step } from './machine-physics.ts';
import type { Level } from './machine-level-types.ts';

const contact = (sourceId: string, targetId = 'ball') => ({ type: 'contact' as const, sourceId, targetId });
const event = (sourceId: string, tick: number): PhysicsEvent => ({ ...contact(sourceId), tick });
const evidence: GoalEvidence = {
  schemaVersion: 1,
  sequence: [contact('wheel-a'), { ...contact('wheel-b'), minTick: 3, maxTick: 6 }],
  forbidden: [contact('bypass')],
};

describe('Kinetic exact goal evidence', () => {
  it('requires the correct IDs, order and inclusive tick window', () => {
    expect(matchesGoalEvidence(evidence, [event('wheel-a', 1), event('wheel-b', 3)], false)).toBe(true);
    expect(matchesGoalEvidence(evidence, [event('wheel-a', 1), event('wheel-b', 6)], false)).toBe(true);
    for (const events of [
      [event('wheel-a', 1), event('wheel-c', 3)],
      [event('wheel-b', 3), event('wheel-a', 4)],
      [event('wheel-a', 3), event('wheel-b', 3)],
      [event('wheel-a', 1), event('wheel-b', 7)],
      [event('wheel-a', 1), event('wheel-b', 3), event('bypass', 4)],
    ]) {
      expect(matchesGoalEvidence(evidence, events, false)).toBe(false);
    }
    expect(matchesGoalEvidence(evidence, [event('wheel-a', 1), event('wheel-b', 3)], true)).toBe(false);
  });

  it('rejects unknown versions, invalid ranges, sparse and oversized rules', () => {
    expect(isGoalEvidence(evidence)).toBe(true);
    for (const rule of [
      { ...evidence, schemaVersion: 2 },
      { ...evidence, sequence: [] },
      { ...evidence, sequence: Array(1) },
      { ...evidence, sequence: [contact('ball')] },
      { ...evidence, sequence: [{ ...contact('wheel-a'), minTick: 4, maxTick: 3 }] },
      { ...evidence, sequence: Array.from({ length: EVIDENCE_RULE_LIMIT + 1 }, () => contact('wheel-a')) },
      { ...evidence, forbidden: null },
    ]) {
      expect(isGoalEvidence(rule)).toBe(false);
      expect(matchesGoalEvidence(rule, [], false)).toBe(false);
    }
  });

  it('checks real solver evidence rather than geometry alone', () => {
    const parts = [
      { id: 'ball', kind: 'ball' as const, x: 400, y: 100, a: 0 },
      { id: 'beam', kind: 'beam' as const, x: 400, y: 300, a: 0 },
    ];
    const live = bodies({ parts, links: [] });
    for (let i = 0; i < 120; i++) step(live, []);
    const goal = { kind: 'deliver' as const, id: 'ball', x: live[0].x, y: live[0].y };
    const level: Level = {
      title: 'Fixture',
      description: 'Fixture',
      budget: 0,
      parts,
      goals: [{ ...goal, evidence: { schemaVersion: 1, sequence: [contact('beam')] } }],
    };
    expect(evaluateLevelGoals(level, live)).toBe(true);
    expect(
      evaluateLevelGoals(
        level,
        live.map((part) => ({ ...part })),
      ),
    ).toBe(false);
    level.goals = [{ ...goal, evidence: { schemaVersion: 1, sequence: [contact('other-beam')] } }];
    expect(evaluateLevelGoals(level, live)).toBe(false);
    level.goals = [goal];
    expect(evaluateLevelGoals(level, live)).toBe(true);
  });

  it('invalidates accumulated completion after a forbidden event', () => {
    const parts = [{ id: 'ball', kind: 'ball' as const, x: 10, y: 10, a: 0 }];
    const live = bodies({ parts, links: [] });
    const goal = { kind: 'deliver' as const, id: 'ball', x: 10, y: 10 };
    const level: Level = {
      title: 'Fixture',
      description: 'Fixture',
      budget: 0,
      parts,
      completion: 'accumulate',
      goals: [
        { ...goal, evidence: { schemaVersion: 1, sequence: [contact('wheel-a')], forbidden: [contact('bypass')] } },
        { ...goal, x: 200 },
      ],
    };
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', 'wheel-a', 'ball');
    expect(evaluateLevelGoals(level, live)).toBe(false);
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', 'bypass', 'ball');
    live[0].x = 200;
    expect(evaluateLevelGoals(level, live)).toBe(false);
  });
});
