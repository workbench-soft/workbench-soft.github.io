import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { hasPhysicsEvidence, physicsEventTrace } from './machine-physics-events.ts';
import { isGoalEvidence, type GoalEvidence } from './machine-goal-evidence.ts';
import { replayRun } from './machine-replay.ts';

const read = (sourceId: string, targetId: string) => ({
  type: 'signal-high' as const,
  sourceId,
  targetId,
  sourcePort: 'signal-out' as const,
  targetPort: 'signal-in' as const,
});

function circuit(): Blueprint {
  return {
    parts: [
      { id: 'clock', kind: 'clock', x: 100, y: 100, a: 0 },
      { id: 'relay', kind: 'timer', x: 250, y: 100, a: 0 },
      { id: 'wheel', kind: 'switchedWheel', x: 500, y: 100, a: 0 },
    ],
    links: [
      { id: 'wire-a', from: 'clock', to: 'relay', length: 0, type: 'wire' },
      { id: 'wire-b', from: 'relay', to: 'wheel', length: 0, type: 'wire' },
    ],
  };
}

describe('W02 electrical port evidence', () => {
  it('records real high-input episodes and respects the relay delay', () => {
    const design = circuit();
    const live = bodies(design);
    const first = { ...read('clock', 'relay'), maxTick: 1 };
    const second = { ...read('relay', 'wheel'), minTick: 22, maxTick: 22 };
    const rule: GoalEvidence = { schemaVersion: 1, sequence: [first, second] };
    for (let i = 0; i < 21; i++) step(live, design.links);
    expect(hasPhysicsEvidence(live, rule)).toBe(false);
    step(live, design.links);
    expect(hasPhysicsEvidence(live, rule)).toBe(true);
    for (let i = 22; i < 100; i++) step(live, design.links);
    const trace = physicsEventTrace(live);
    expect(trace.events.filter((event) => event.type === 'signal-high')).toEqual([
      { ...read('clock', 'relay'), tick: 1 },
      { ...read('relay', 'wheel'), tick: 22 },
      { ...read('clock', 'relay'), tick: 61 },
      { ...read('relay', 'wheel'), tick: 82 },
    ]);
    expect(physicsEventTrace(replayRun(design, -1, 100))).toEqual(trace);
    expect(hasPhysicsEvidence(bodies(design), rule)).toBe(false);
  });

  it('rejects missing or reversed port roles and observes no disconnected input', () => {
    const design = circuit();
    design.links.pop();
    const live = bodies(design);
    for (let i = 0; i < 100; i++) step(live, design.links);
    expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [read('relay', 'wheel')] })).toBe(false);
    const pattern = read('clock', 'relay');
    expect(isGoalEvidence({ schemaVersion: 1, sequence: [pattern] })).toBe(true);
    const missingPort = { ...pattern, sourcePort: undefined };
    const reversedPort = { ...pattern, targetPort: 'signal-out' };
    expect(isGoalEvidence({ schemaVersion: 1, sequence: [missingPort] })).toBe(false);
    expect(isGoalEvidence({ schemaVersion: 1, sequence: [reversedPort] })).toBe(false);
  });
});
