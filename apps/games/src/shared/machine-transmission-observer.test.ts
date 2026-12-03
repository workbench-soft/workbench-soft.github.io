import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { hasPhysicsEvidence, physicsEventTrace } from './machine-physics-events.ts';
import { isGoalEvidence } from './machine-goal-evidence.ts';
import { replayRun } from './machine-replay.ts';
import { part } from './machine-puzzle-builder.ts';

function circuit(connected: boolean): Blueprint {
  const design: Blueprint = {
    parts: [
      part('drive', 'pulleyTorqueHeavy', 280, 300),
      part('clutch', 'beltClutch', 480, 300),
      part('load', 'pulleyDrive', 680, 300),
      part('clock', 'clock', 480, 100),
    ],
    links: [
      { id: 'drive-clutch', from: 'drive', to: 'clutch', length: 200, type: 'belt' },
      { id: 'clutch-load', from: 'clutch', to: 'load', length: 200, type: 'belt' },
    ],
  };
  if (connected) design.links.push({ id: 'wire', from: 'clock', to: 'clutch', length: 0, type: 'wire' });
  return design;
}

const load = (sourceId: string, targetId: string) => ({
  type: 'transmission-load' as const,
  sourceId,
  targetId,
  sourcePort: 'axle' as const,
  targetPort: 'axle' as const,
});

describe('W02 transmission goal evidence', () => {
  it('observes load only on actual engaged constraints and reconstructs it through replay', () => {
    const design = circuit(true);
    const live = bodies(design);
    for (let i = 0; i < 90; i++) step(live, design.links);
    const trace = physicsEventTrace(live);
    const events = trace.events.filter((event) => event.type === 'transmission-load');
    expect(events.length).toBeGreaterThan(0);
    expect(events.every((event) => event.tick <= 30 || event.tick >= 61)).toBe(true);
    for (const pattern of [load('clutch', 'load'), load('load', 'clutch')]) {
      expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [pattern] })).toBe(true);
    }
    expect(physicsEventTrace(replayRun(design, -1, 90))).toEqual(trace);
    const absent = circuit(false);
    const reset = bodies(absent);
    for (let i = 0; i < 90; i++) step(reset, absent.links);
    expect(physicsEventTrace(reset).events.some((event) => event.type === 'transmission-load')).toBe(false);
  });

  it('requires axle ports rather than electrical or absent port roles', () => {
    const pattern = load('drive', 'clutch');
    expect(isGoalEvidence({ schemaVersion: 1, sequence: [pattern] })).toBe(true);
    const invalid = { ...pattern, sourcePort: 'signal-out' };
    expect(isGoalEvidence({ schemaVersion: 1, sequence: [invalid] })).toBe(false);
  });
});
