import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { beginEventTick, hasPhysicsEvidence, recordPhysicsEvent } from './machine-physics-events.ts';
import { isGoalEvidence, type EventPattern } from './machine-goal-evidence.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import type { Goal, Level } from './machine-level-types.ts';

const contact: EventPattern = { type: 'contact', sourceId: 'source', targetId: 'target' };
const rule = { schemaVersion: 1, sequence: [{ ...contact, minDuration: 2, maxDuration: 3 }] };

describe('W02 bounded goal duration and tolerance', () => {
  it('requires a closed episode within the inclusive duration bounds', () => {
    const live = bodies({ parts: [], links: [] });
    const observe = () => {
      beginEventTick(live);
      recordPhysicsEvent(live, 'contact', 'source', 'target');
    };
    observe();
    observe();
    expect(hasPhysicsEvidence(live, rule)).toBe(false);
    observe();
    expect(hasPhysicsEvidence(live, rule)).toBe(false);
    beginEventTick(live);
    expect(hasPhysicsEvidence(live, rule)).toBe(true);
    const long = bodies({ parts: [], links: [] });
    for (let tick = 0; tick < 4; tick++) {
      beginEventTick(long);
      recordPhysicsEvent(long, 'contact', 'source', 'target');
    }
    beginEventTick(long);
    expect(hasPhysicsEvidence(long, rule)).toBe(false);
    expect(isGoalEvidence({ ...rule, sequence: [{ ...contact, minDuration: 3, maxDuration: 2 }] })).toBe(false);
    expect(isGoalEvidence({ ...rule, forbidden: [{ ...contact, maxDuration: 3 }] })).toBe(false);
  });

  it('keeps legacy delivery tolerance and rejects invalid explicit limits', () => {
    const goal: Goal = { kind: 'deliver', id: 'target', x: 100, y: 100 };
    const parts = bodies({ parts: [{ id: 'target', kind: 'ball', x: 140, y: 125, a: 0 }], links: [] });
    const level: Level = { title: 'Fixture', description: 'Fixture', budget: 0, parts: [], goals: [goal] };
    expect(evaluateLevelGoals(level, parts)).toBe(true);
    goal.tolerance = { x: 39, y: 25 };
    expect(evaluateLevelGoals(level, parts)).toBe(false);
    goal.tolerance = { x: 40, y: 25 };
    expect(evaluateLevelGoals(level, parts)).toBe(true);
    goal.tolerance = { x: Infinity, y: 25 };
    expect(evaluateLevelGoals(level, parts)).toBe(false);
  });
});
