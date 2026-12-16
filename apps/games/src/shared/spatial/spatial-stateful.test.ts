import { beforeAll, describe, expect, it } from 'vitest';
import { applySwitchEvent } from '../machine-run-switch-events.ts';
import { activeSignals } from '../machine-signal-graph.ts';
import { bodies, type Blueprint, type Body, type Kind } from '../machine.ts';
import { step } from '../machine-physics.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { SIGNAL_EXTRA_BYTES } from './spatial-signal-snapshot.ts';
import { restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const devices: Kind[] = ['edgeDetector', 'pulseGenerator', 'toggleLatch', 'counterThree', 'debounce'];
const fixture: Blueprint = {
  space: 'spatial',
  parts: [
    { id: 'source', kind: 'manualSwitch', x: 100, y: 100, a: 0, switchOn: false },
    { id: 'clock', kind: 'clock', x: 200, y: 100, a: 0 },
    ...devices.map((kind, index) => ({ id: kind, kind, x: 100 + index * 100, y: 250, a: 0 })),
  ],
  links: devices.map((id) => ({ id, from: 'source', to: id, type: 'wire', length: 0 })),
};

function drive(live: Body[], tick: number) {
  const rising = [1, 11, 25, 58, 76].includes(tick);
  if (rising || [9, 19, 33, 65, 80].includes(tick)) {
    applySwitchEvent(live, { tick: tick - 1, partId: 'source', on: rising });
  }
}

const samples = (live: Body[]) => activeSignals(live).toSorted();
function spatialTick(live: Body[], tick: number) {
  drive(live, tick);
  stepSpatial(live, fixture.links);
  return samples(live);
}

describe('spatial signal memory', () => {
  it('matches Planck through 120 ticks and all six circuit device types', () => {
    expect(spatialDesignIssue(fixture)).toBeUndefined();
    const planar = bodies({ ...fixture, space: 'planar' });
    const spatial = bodies(fixture);
    for (let tick = 1; tick <= 120; tick++) {
      drive(planar, tick);
      step(planar, fixture.links);
      expect(spatialTick(spatial, tick), `tick ${tick}`).toEqual(samples(planar));
    }
    expect(spatialTick(bodies(fixture), 1)).toEqual([
      'clock',
      'edgeDetector',
      'pulseGenerator',
      'source',
      'toggleLatch',
    ]);
  });

  it.each([5, 10, 28, 59, 60, 64])('resumes samples and clock phase after tick %s', (boundary) => {
    const live = bodies(fixture);
    for (let tick = 1; tick <= boundary; tick++) spatialTick(live, tick);
    const snapshot = takeSpatialSnapshot(live);
    const restored = bodies({ ...fixture, parts: fixture.parts.toReversed() });
    restoreSpatialSnapshot(restored, snapshot.slice(), fixture.links);
    expect(samples(restored)).toEqual(samples(live));
    for (let tick = boundary + 1; tick <= 100; tick++) {
      expect(spatialTick(restored, tick), `tick ${tick}`).toEqual(spatialTick(live, tick));
    }
  });

  it('rejects a bad phase or an invalid memory row before changing live state', () => {
    const live = bodies(fixture);
    spatialTick(live, 1);
    const snapshot = takeSpatialSnapshot(live);
    const offset = 3 + fixture.parts.length * (1 + SIGNAL_EXTRA_BYTES);
    const badPhase = snapshot.slice();
    badPhase[offset] = 60;
    expect(() => restoreSpatialSnapshot(live, badPhase)).toThrow('Invalid spatial signal clock');
    const badRow = snapshot.slice();
    badRow[offset + 2] = 7;
    expect(() => restoreSpatialSnapshot(live, badRow)).toThrow('Invalid spatial signal memory');
    expect(takeSpatialSnapshot(live)).toEqual(snapshot);
  });
});
