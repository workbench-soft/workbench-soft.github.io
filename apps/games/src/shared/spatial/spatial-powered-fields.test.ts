import { beforeAll, describe, expect, it } from 'vitest';
import { hasSignal, signalPath } from '../machine-signal-graph.ts';
import { applySwitchEvent } from '../machine-run-switch-events.ts';
import { bodies, type Blueprint } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function fixture(on: boolean): Blueprint {
  return {
    space: 'spatial',
    parts: [
      { id: 'switch', kind: 'manualSwitch', x: 100, y: 100, a: 0, switchOn: on },
      { id: 'gate', kind: 'notGate', x: 200, y: 100, a: 0 },
      { id: 'fan', kind: 'switchedFan', x: 340, y: 300, z: 100, a: 0 },
      { id: 'ball', kind: 'ball', x: 400, y: 300, z: 100, a: 0 },
    ],
    links: [
      { id: 'sg', from: 'switch', to: 'gate', length: 0, type: 'wire' },
      { id: 'gf', from: 'gate', to: 'fan', length: 0, type: 'wire' },
    ],
  };
}

describe('Spatial signal-powered fields', () => {
  it('drives the fan only while the connected signal is high', () => {
    const powered = fixture(false);
    const idle = fixture(true);
    expect(spatialDesignIssue(powered)).toBeUndefined();
    const a = bodies(powered);
    const b = bodies(idle);
    for (let i = 0; i < 30; i++) {
      stepSpatial(a, powered.links);
      stepSpatial(b, idle.links);
    }
    expect(hasSignal(a, 'fan')).toBe(true);
    expect(hasSignal(b, 'fan')).toBe(false);
    expect(a[3].x - b[3].x).toBeGreaterThan(2);
  });

  it('attracts a steel ball only when the switched magnet receives power', () => {
    const design = fixture(false);
    design.parts[2] = { ...design.parts[2], kind: 'switchedMagnet' };
    design.parts[3] = { ...design.parts[3], kind: 'steel' };
    const powered = bodies(design);
    const idle = bodies(design);
    applySwitchEvent(idle, { tick: 0, partId: 'switch', on: true });
    expect(spatialDesignIssue(design)).toBeUndefined();
    stepSpatial(powered, design.links);
    stepSpatial(idle, design.links);
    expect(hasSignal(powered, 'fan')).toBe(true);
    expect(hasSignal(idle, 'fan')).toBe(false);
    expect(powered[3].vx).toBeLessThan(-1);
    expect(idle[3].vx).toBe(0);
  });

  it('restores live switch state, provenance and subsequent physical poses from copied bytes', () => {
    const design = fixture(false);
    const live = bodies(design);
    for (let i = 0; i < 10; i++) stepSpatial(live, design.links);
    const snapshot = takeSpatialSnapshot(live);
    const expectedPath = signalPath(live, live[2]).map((p) => p.id);
    expect(expectedPath).toEqual(['switch', 'gate']);
    for (let i = 0; i < 20; i++) stepSpatial(live, design.links);
    const expected = positionHash(live);
    applySwitchEvent(live, { tick: 30, partId: 'switch', on: true });
    stepSpatial(live, design.links);
    expect(hasSignal(live, 'fan')).toBe(false);
    restoreSpatialSnapshot(live, snapshot);
    expect(live[0].switchOn).toBe(false);
    expect(hasSignal(live, 'fan')).toBe(true);
    expect(signalPath(live, live[2]).map((p) => p.id)).toEqual(expectedPath);

    const restored = bodies(design);
    restoreSpatialSnapshot(restored, snapshot.slice(), design.links);
    expect(signalPath(restored, restored[2]).map((p) => p.id)).toEqual(expectedPath);
    for (let i = 0; i < 20; i++) {
      stepSpatial(live, design.links);
      stepSpatial(restored, design.links);
    }
    expect(positionHash(live)).toBe(expected);
    expect(positionHash(restored)).toBe(expected);
  });
});
