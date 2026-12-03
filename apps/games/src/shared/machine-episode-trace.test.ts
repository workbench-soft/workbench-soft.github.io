import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { authoredId } from './machine-authored.ts';
import { verifyAuthoredReference } from './machine-reference-verification.ts';
import {
  beginEventTick,
  physicsEpisodeTrace,
  physicsEventTrace,
  recordPhysicsEvent,
} from './machine-physics-events.ts';

describe('W02 reproducible diagnostic episodes', () => {
  it('retains durations, gaps and independent snapshots without changing V1', () => {
    const live = bodies({ parts: [], links: [] });
    for (let tick = 1; tick <= 5; tick++) {
      beginEventTick(live);
      if (tick !== 4) recordPhysicsEvent(live, 'contact', 'source', 'target');
    }
    const first = physicsEpisodeTrace(live);
    expect(first.schemaVersion).toBe(2);
    expect(first.events.map(({ tick, endTick }) => [tick, endTick])).toEqual([
      [1, 3],
      [5, 5],
    ]);
    expect(physicsEventTrace(live).events).toEqual(first.events.map(({ endTick: _endTick, ...event }) => event));
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', 'source', 'target');
    expect(first.events[1].endTick).toBe(5);
    expect(physicsEpisodeTrace(live).events[1].endTick).toBe(6);
    expect(physicsEpisodeTrace(bodies({ parts: [], links: [] })).events).toEqual([]);
  });

  it('captures the complete bounded reproduction recipe on failure', async () => {
    const id = authoredId(0);
    const result = await verifyAuthoredReference(id, 1);
    expect(result.won).toBe(false);
    expect(result.counterexample?.tick).toBe(1);
    expect(result.counterexample?.trace.schemaVersion).toBe(2);
    expect(result.counterexample?.trace.tick).toBe(1);
    expect(result.counterexample?.blueprint.parts.length).toBeGreaterThan(0);
    expect(await verifyAuthoredReference(id, 1)).toEqual(result);
    const success = await verifyAuthoredReference(id);
    expect(success.won).toBe(true);
    expect(success.counterexample).toBeUndefined();
  });
});
