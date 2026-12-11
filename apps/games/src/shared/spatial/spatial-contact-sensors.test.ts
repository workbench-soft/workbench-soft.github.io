import { beforeAll, describe, expect, it } from 'vitest';
import { hasSignal, wasSignalActive } from '../machine-signal-graph.ts';
import { bodies, type Body, type Kind, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { stepSpatial } from './spatial-world.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const at = (id: string, kind: Kind, x: number, y: number, z: number): Part => ({ id, kind, x, y, z, a: 0 });

function fixture(kind: Kind, payloads: Part[]): Body[] {
  const design = {
    space: 'spatial' as const,
    parts: [at('sensor', kind, 250, 250, 100), ...payloads],
    links: [],
  };
  expect(spatialDesignIssue(design)).toBeUndefined();
  return bodies(design);
}

function run(live: Body[], ticks: number): boolean[] {
  const states: boolean[] = [];
  for (let i = 0; i < ticks; i++) {
    stepSpatial(live);
    states.push(hasSignal(live, 'sensor'));
  }
  return states;
}

describe('Spatial contact sensors (S3D03)', () => {
  it('detects a pass-through overlap in depth, then clears when the ball leaves', () => {
    const live = fixture('contactSensor', [at('ball', 'ball', 250, 140, 100)]);
    const states = run(live, 120);
    expect(states[0]).toBe(false);
    expect(states).toContain(true);
    expect(states.at(-1)).toBe(false);
    expect(wasSignalActive(live, 'sensor')).toBe(true);
    expect(live[1].y).toBeGreaterThan(300);
  });

  it('reproduces subsequent sensor states and poses after a solver snapshot restore', () => {
    const payload = at('ball', 'ball', 250, 140, 100);
    const straight = fixture('contactSensor', [payload]);
    const restored = fixture('contactSensor', [payload]);
    expect(run(restored, 30)).toEqual(run(straight, 30));
    const snapshot = takeSpatialSnapshot(restored);
    const expected = run(straight, 90);
    run(restored, 45);
    restoreSpatialSnapshot(restored, snapshot);
    expect(run(restored, 90)).toEqual(expected);
    expect(positionHash(restored)).toBe(positionHash(straight));
  });

  it('does not detect the same projected pose at another depth', () => {
    const live = fixture('contactSensor', [at('ball', 'ball', 250, 140, 300)]);
    expect(run(live, 120)).not.toContain(true);
    expect(wasSignalActive(live, 'sensor')).toBe(false);
  });

  it('keeps a solid limit switch high under a light resting load', () => {
    const live = fixture('limitSwitch', [at('foam', 'block', 250, 140, 100)]);
    expect(run(live, 180).at(-1)).toBe(true);
    expect(live[1].y).toBeLessThan(250);
  });

  it('honors the pressure threshold and resets with a new world', () => {
    const light = fixture('pressureSwitch', [at('foam', 'block', 250, 140, 100)]);
    const heavy = fixture('pressureSwitch', [at('weight', 'weight', 250, 140, 100)]);
    expect(run(light, 180)).not.toContain(true);
    expect(run(heavy, 180).at(-1)).toBe(true);
    const reset = fixture('pressureSwitch', [at('weight', 'weight', 250, 140, 100)]);
    expect(run(reset, 1)).toEqual([false]);
    expect(wasSignalActive(reset, 'sensor')).toBe(false);
  });
});
