import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { beginEventTick, hasPhysicsEvidence, recordPhysicsEvent } from './machine-physics-events.ts';
import { isGoalEvidence, matchesGoalEvidence, type EventPattern } from './machine-goal-evidence.ts';

const contact = (sourceId: string): EventPattern => ({ type: 'contact', sourceId, targetId: 'ball' });
const rule = (sequence: EventPattern[], forbidden?: EventPattern[]) => ({ schemaVersion: 1, sequence, forbidden });
const event = (sourceId: string, tick: number) => ({ type: 'contact' as const, sourceId, targetId: 'ball', tick });

describe('W02 temporal goal evidence', () => {
  it('counts consecutive observed ticks, not duplicates or time since the last contact', () => {
    const live = bodies({ parts: [], links: [] });
    const sustained = rule([{ ...contact('beam'), minDuration: 3 }]);
    const observe = () => recordPhysicsEvent(live, 'contact', 'beam', 'ball');
    beginEventTick(live);
    observe();
    observe();
    expect(hasPhysicsEvidence(live, sustained)).toBe(false);
    beginEventTick(live);
    observe();
    beginEventTick(live);
    beginEventTick(live);
    observe();
    expect(hasPhysicsEvidence(live, sustained)).toBe(false);
    beginEventTick(live);
    observe();
    beginEventTick(live);
    observe();
    expect(hasPhysicsEvidence(live, sustained)).toBe(true);
  });

  it('finds a later viable prefix when an early match exceeds the relative window', () => {
    const sequence = rule([contact('a'), { ...contact('b'), minDelay: 2, maxDelay: 3 }, contact('c')]);
    const events = [event('a', 1), event('a', 5), event('b', 7), event('c', 8)];
    expect(matchesGoalEvidence(sequence, events, false)).toBe(true);
    expect(
      matchesGoalEvidence(
        sequence,
        events.filter((e) => e.tick !== 5),
        false,
      ),
    ).toBe(false);
    expect(matchesGoalEvidence(sequence, events, true)).toBe(false);
    expect(matchesGoalEvidence(sequence, [event('a', 5), event('b', 5), event('c', 8)], false)).toBe(false);
  });

  it('qualifies forbidden episodes by duration and rejects relative forbidden windows', () => {
    const required = rule([contact('a')], [{ ...contact('b'), minDuration: 3 }]);
    const events = [event('a', 1), event('b', 2)];
    expect(matchesGoalEvidence(required, events, false, [1, 3])).toBe(true);
    expect(matchesGoalEvidence(required, events, false, [1, 4])).toBe(false);
    for (const invalid of [
      rule([{ ...contact('a'), minDuration: 0 }]),
      rule([{ ...contact('a'), minDelay: 1 }]),
      rule([contact('a'), { ...contact('b'), minDelay: 3, maxDelay: 2 }]),
      rule([contact('a')], [{ ...contact('b'), maxDelay: 1 }]),
    ]) {
      expect(isGoalEvidence(invalid)).toBe(false);
    }
  });
});
