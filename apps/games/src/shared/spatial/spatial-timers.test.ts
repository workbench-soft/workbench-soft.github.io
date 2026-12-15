import { beforeAll, describe, expect, it } from 'vitest';
import { hasSignal, signalPath, wasSignalActive } from '../machine-signal-graph.ts';
import { inspectTimer } from '../machine-signal-inspection.ts';
import { applySwitchEvent } from '../machine-run-switch-events.ts';
import { bodies, type Blueprint, type Body, type Kind } from '../machine.ts';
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
function fixture(kind: Kind, delayTicks?: number): Blueprint {
  return {
    space: 'spatial',
    parts: [
      { id: 'switch', kind: 'manualSwitch', x: 100, y: 100, a: 0, switchOn: true },
      { id: 'timer', kind, x: 200, y: 100, a: 0, ...(delayTicks === undefined ? {} : { delayTicks }) },
      { id: 'gate', kind: 'notGate', x: 300, y: 100, a: 0 },
    ],
    links: [
      { id: 'st', from: 'switch', to: 'timer', length: 0, type: 'wire' },
      { id: 'tg', from: 'timer', to: 'gate', length: 0, type: 'wire' },
    ],
  };
}
function run(design: Blueprint, live: Body[], ticks: number) {
  for (let i = 0; i < ticks; i++) stepSpatial(live, design.links);
}
const delays = [
  ['relay', 0],
  ['timerFast', 6],
  ['timer', 21],
  ['timerSecond', 60],
  ['timerLong', 120],
  ['adjustableTimer', 3],
] as const;
describe('Spatial relays and timers', () => {
  it.each(delays)('runs %s with its exact delay of %i ticks', (kind, delay) => {
    const design = fixture(kind, kind === 'adjustableTimer' ? delay : undefined);
    expect(spatialDesignIssue(design)).toBeUndefined();
    const live = bodies(design);
    for (let tick = 0; tick < delay; tick++) {
      run(design, live, 1);
      expect(hasSignal(live, 'timer')).toBe(false);
      expect(inspectTimer(live, 'timer', delay).remainingTicks).toBe(delay - tick);
    }
    run(design, live, 1);
    expect(hasSignal(live, 'timer')).toBe(true);
    expect(hasSignal(live, 'gate')).toBe(false);
    expect(signalPath(live, live[1]).map((p) => p.id)).toEqual(['switch']);
    expect(applySwitchEvent(live, { tick: delay + 1, partId: 'switch', on: false })).toBe(true);
    run(design, live, 1);
    expect(hasSignal(live, 'timer')).toBe(false);
    expect(hasSignal(live, 'gate')).toBe(true);
    expect(inspectTimer(live, 'timer', delay).remainingTicks).toBeNull();
  });
  it('restores a pending countdown into the same run and a copied snapshot', () => {
    const design = fixture('adjustableTimer', 6);
    const live = bodies(design);
    run(design, live, 3);
    const pending = takeSpatialSnapshot(live);
    run(design, live, 4);
    expect(hasSignal(live, 'timer')).toBe(true);
    const active = takeSpatialSnapshot(live);
    const copy = bodies(design);
    restoreSpatialSnapshot(live, pending);
    restoreSpatialSnapshot(copy, pending.slice(), design.links);
    for (const items of [live, copy]) {
      expect(wasSignalActive(items, 'timer')).toBe(false);
      expect(inspectTimer(items, 'timer', 6).remainingTicks).toBe(4);
      run(design, items, 3);
      expect(hasSignal(items, 'timer')).toBe(false);
      run(design, items, 1);
      expect(hasSignal(items, 'timer')).toBe(true);
      restoreSpatialSnapshot(items, active);
      expect(inspectTimer(items, 'timer', 6).remainingTicks).toBe(0);
    }
  });
  it('rejects corrupt timer rows or contradictory flags before changing a live run', () => {
    const design = fixture('adjustableTimer', 6);
    const live = bodies(design);
    run(design, live, 1);
    const bytes = takeSpatialSnapshot(live);
    const row = 3 + live.length * (1 + SIGNAL_EXTRA_BYTES);
    new DataView(bytes.buffer).setUint16(row, 65535, true);
    expect(() => restoreSpatialSnapshot(live, bytes)).toThrow('Invalid spatial timer snapshot row');
    new DataView(bytes.buffer).setUint16(row, 1, true);
    expect(() => restoreSpatialSnapshot(live, bytes)).toThrow('Invalid spatial timer output flag');
    bytes[0] = 2;
    expect(() => restoreSpatialSnapshot(live, bytes)).toThrow('Unsupported spatial snapshot format');
    expect(inspectTimer(live, 'timer', 6).remainingTicks).toBe(6);
    expect(hasSignal(live, 'timer')).toBe(false);
  });
});
