import { describe, expect, it } from 'vitest';
import { isGoalEvidence, matchesGoalEvidence, type EventPattern } from './machine-goal-evidence.ts';

const contact = (sourceId: string): EventPattern => ({ type: 'contact', sourceId, targetId: 'ball' });
const event = (sourceId: string, tick: number) => ({ type: 'contact' as const, sourceId, targetId: 'ball', tick });

describe('W02 alternative evidence routes', () => {
  const rule = {
    schemaVersion: 1,
    alternatives: [
      [contact('a'), contact('b')],
      [contact('c'), { ...contact('d'), minDelay: 2, maxDelay: 4 }],
    ],
    forbidden: [contact('bypass')],
  };

  it('accepts one complete route but not a mixture of incomplete routes', () => {
    expect(matchesGoalEvidence(rule, [event('a', 1), event('b', 2)], false)).toBe(true);
    expect(matchesGoalEvidence(rule, [event('c', 1), event('d', 3)], false)).toBe(true);
    expect(matchesGoalEvidence(rule, [event('a', 1), event('d', 3)], false)).toBe(false);
    expect(matchesGoalEvidence(rule, [event('c', 1), event('d', 6)], false)).toBe(false);
  });

  it('applies forbidden events and truncation to every route', () => {
    const events = [event('a', 1), event('b', 2), event('bypass', 3)];
    expect(matchesGoalEvidence(rule, events, false)).toBe(false);
    expect(matchesGoalEvidence(rule, events.slice(0, 2), true)).toBe(false);
  });

  it('rejects ambiguous, empty, sparse or oversized route sets', () => {
    expect(isGoalEvidence(rule)).toBe(true);
    for (const invalid of [
      { ...rule, sequence: [contact('a')] },
      { ...rule, alternatives: [] },
      { ...rule, alternatives: [[]] },
      { ...rule, alternatives: Array(1) },
      { ...rule, alternatives: [[{ ...contact('a'), minDelay: 1 }]] },
      { ...rule, alternatives: [Array.from({ length: 32 }, () => contact('a'))] },
    ]) {
      expect(isGoalEvidence(invalid)).toBe(false);
    }
  });
});
