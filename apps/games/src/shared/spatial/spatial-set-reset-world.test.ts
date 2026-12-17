import { beforeAll, describe, expect, it } from 'vitest';
import { hasSignal, signalPath, wasSignalActive } from '../machine-signal-graph.ts';
import { applySwitchEvent } from '../machine-run-switch-events.ts';
import { bodies, type Blueprint, type Body } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function fixture(): Blueprint {
  return {
    space: 'spatial',
    parts: [
      { id: 'set', kind: 'manualSwitch', x: 100, y: 100, a: 0, switchOn: false },
      { id: 'reset', kind: 'manualSwitch', x: 100, y: 200, a: 0, switchOn: false },
      { id: 'latch', kind: 'setResetLatch', x: 250, y: 100, a: 0 },
      { id: 'gate', kind: 'notGate', x: 400, y: 100, a: 0 },
    ],
    links: [
      { id: 'r', from: 'reset', to: 'latch', length: 0, type: 'wire', targetPort: 'reset' },
      { id: 's', from: 'set', to: 'latch', length: 0, type: 'wire', targetPort: 'set' },
      { id: 'g', from: 'latch', to: 'gate', length: 0, type: 'wire' },
    ],
  };
}

function switchAt(live: Body[], tick: number, partId: string, on: boolean) {
  expect(applySwitchEvent(live, { tick, partId, on })).toBe(true);
}

describe('Spatial SET/RESET latch', () => {
  it('uses named inputs, holds and resets a downstream circuit', () => {
    const design = fixture();
    expect(spatialDesignIssue(design)).toBeUndefined();
    const live = bodies(design);
    stepSpatial(live, design.links);
    expect(hasSignal(live, 'latch')).toBe(false);
    expect(hasSignal(live, 'gate')).toBe(true);
    switchAt(live, 1, 'set', true);
    stepSpatial(live, design.links);
    switchAt(live, 2, 'set', false);
    stepSpatial(live, design.links);
    expect(hasSignal(live, 'latch')).toBe(true);
    expect(hasSignal(live, 'gate')).toBe(false);
    expect(signalPath(live, live[2]).map((p) => p.id)).toEqual(['set']);
    switchAt(live, 3, 'set', true);
    switchAt(live, 3, 'reset', true);
    stepSpatial(live, design.links);
    expect(hasSignal(live, 'latch')).toBe(false);
    expect(hasSignal(live, 'gate')).toBe(true);
    expect(wasSignalActive(live, 'latch')).toBe(true);
    const fresh = bodies(design);
    stepSpatial(fresh, design.links);
    expect(wasSignalActive(fresh, 'latch')).toBe(false);
  });
  it('holds the restored output with SET low in the original and a copied run', () => {
    const design = fixture();
    const live = bodies(design);
    switchAt(live, 0, 'set', true);
    stepSpatial(live, design.links);
    switchAt(live, 1, 'set', false);
    stepSpatial(live, design.links);
    const snapshot = takeSpatialSnapshot(live);
    switchAt(live, 2, 'reset', true);
    stepSpatial(live, design.links);
    expect(hasSignal(live, 'latch')).toBe(false);
    const copy = bodies(design);
    restoreSpatialSnapshot(live, snapshot);
    restoreSpatialSnapshot(copy, snapshot.slice(), design.links);
    for (const items of [live, copy]) {
      expect(hasSignal(items, 'latch')).toBe(true);
      expect(signalPath(items, items[2]).map((p) => p.id)).toEqual(['set']);
      stepSpatial(items, design.links);
      expect(hasSignal(items, 'set')).toBe(false);
      expect(hasSignal(items, 'reset')).toBe(false);
      expect(hasSignal(items, 'latch')).toBe(true);
      switchAt(items, 3, 'reset', true);
      stepSpatial(items, design.links);
      expect(hasSignal(items, 'latch')).toBe(false);
    }
  });
});
