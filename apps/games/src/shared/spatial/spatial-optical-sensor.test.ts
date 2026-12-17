import { beforeAll, describe, expect, it } from 'vitest';
import { hasSignal, wasSignalActive } from '../machine-signal-graph.ts';
import { bodies, type Blueprint, type Body } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function fixture(z = 100) {
  const design: Blueprint = {
    space: 'spatial',
    parts: [
      { id: 'sensor', kind: 'sensor', x: 250, y: 250, z: 100, a: 0 },
      { id: 'ball', kind: 'ball', x: 250, y: 140, z, a: 0 },
    ],
    links: [],
  };
  expect(spatialDesignIssue(design)).toBeUndefined();
  return bodies(design);
}

function run(live: Body[], ticks: number) {
  const signals: boolean[] = [];
  for (let i = 0; i < ticks; i++) {
    stepSpatial(live);
    signals.push(hasSignal(live, 'sensor'));
  }
  return signals;
}

describe('Spatial optical sensor latch', () => {
  it('latches on a real crossing and stays active after the ball leaves', () => {
    const live = fixture();
    const signals = run(live, 120);
    expect(signals[0]).toBe(false);
    expect(signals).toContain(true);
    expect(signals.slice(signals.indexOf(true)).every(Boolean)).toBe(true);
    expect(live[1].y).toBeGreaterThan(300);
    expect(wasSignalActive(live, 'sensor')).toBe(true);
    expect(run(fixture(300), 120)).not.toContain(true);
    expect(run(fixture(), 1)).toEqual([false]);
  });

  it('rewinds the latch and history to the snapshot, not the latest run state', () => {
    const live = fixture();
    run(live, 1);
    const beforeCrossing = takeSpatialSnapshot(live);
    run(live, 119);
    const afterCrossing = takeSpatialSnapshot(live);
    const finishedHash = positionHash(live);
    expect(hasSignal(live, 'sensor')).toBe(true);
    restoreSpatialSnapshot(live, beforeCrossing);
    expect(hasSignal(live, 'sensor')).toBe(false);
    expect(wasSignalActive(live, 'sensor')).toBe(false);
    run(live, 119);
    expect(hasSignal(live, 'sensor')).toBe(true);
    expect(positionHash(live)).toBe(finishedHash);

    // A copied byte snapshot also restores the latch into a separate run with the same design.
    const restored = fixture();
    restoreSpatialSnapshot(restored, afterCrossing.slice());
    expect(hasSignal(restored, 'sensor')).toBe(true);
    expect(wasSignalActive(restored, 'sensor')).toBe(true);
    expect(positionHash(restored)).toBe(finishedHash);
    expect(run(restored, 60).every(Boolean)).toBe(true);
  });

  it('refuses a malformed signal snapshot without changing the current latch', () => {
    const live = fixture();
    run(live, 120);
    const invalid = takeSpatialSnapshot(live);
    invalid[3] = 255;
    expect(() => restoreSpatialSnapshot(live, invalid)).toThrow('Invalid spatial sensor snapshot');
    expect(hasSignal(live, 'sensor')).toBe(true);
  });
});
