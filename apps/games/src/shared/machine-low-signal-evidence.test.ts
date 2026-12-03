import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';
import { hasPhysicsEvidence, physicsCombinedEpisodeTrace, physicsEpisodeTrace } from './machine-physics-events.ts';
import type { EventPattern, GoalEvidence } from './machine-goal-evidence.ts';

const low: EventPattern = {
  type: 'signal-low',
  sourceId: 'clock',
  targetId: 'latch',
  sourcePort: 'signal-out',
  targetPort: 'set',
};
const high: EventPattern = { ...low, type: 'signal-high' };
const design: Blueprint = {
  parts: [
    part('clock', 'clock', 100, 100),
    part('reset', 'manualSwitch', 100, 200),
    part('latch', 'setResetLatch', 300, 100),
  ],
  links: [
    { id: 'a', from: 'clock', to: 'latch', type: 'wire', length: 0, targetPort: 'set' },
    { id: 'b', from: 'reset', to: 'latch', type: 'wire', length: 0, targetPort: 'reset' },
  ],
};

describe('W02 observed low signal evidence', () => {
  it('matches a connected low interval between high episodes and preserves legacy snapshots', () => {
    const live = bodies(design);
    const rule: GoalEvidence = {
      schemaVersion: 1,
      sequence: [high, { ...low, minDuration: 30, maxDuration: 30 }, { ...high, minTick: 61 }],
    };
    for (let i = 0; i < 60; i++) step(live, design.links);
    expect(hasPhysicsEvidence(live, rule)).toBe(false);
    step(live, design.links);
    expect(hasPhysicsEvidence(live, rule)).toBe(true);
    const trace = physicsCombinedEpisodeTrace(live);
    expect(trace.schemaVersion).toBe(3);
    expect(trace.events).toContainEqual({ ...low, tick: 31, endTick: 60 });
    expect(trace.events).toContainEqual({ ...low, sourceId: 'reset', targetPort: 'reset', tick: 1, endTick: 61 });
    expect(physicsEpisodeTrace(live).events).not.toContainEqual(expect.objectContaining({ type: 'signal-low' }));
    expect(physicsCombinedEpisodeTrace(replayRun(design, -1, 61))).toEqual(trace);
    expect(hasPhysicsEvidence(bodies(design), rule)).toBe(false);
  });

  it('does not interpret disconnected or incorrectly named ports as low observations', () => {
    const disconnected = { ...design, links: design.links.slice(1) };
    const live = bodies(disconnected);
    for (let i = 0; i < 61; i++) step(live, disconnected.links);
    expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [low] })).toBe(false);
    expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [{ ...low, sourceId: 'reset' }] })).toBe(false);
    expect(
      hasPhysicsEvidence(live, {
        schemaVersion: 1,
        sequence: [{ ...low, sourceId: 'reset', targetPort: 'reset' }],
      }),
    ).toBe(true);
  });
});
