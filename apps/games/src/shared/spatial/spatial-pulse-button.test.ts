import { beforeAll, describe, expect, it } from 'vitest';
import { hasSignal, wasSignalActive } from '../machine-signal-graph.ts';
import { remainingPulseTicks } from '../machine-button-pulse.ts';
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
const design: Blueprint = {
  space: 'spatial',
  parts: [
    { id: 'button', kind: 'manualButton', x: 100, y: 100, a: 0 },
    { id: 'gate', kind: 'notGate', x: 250, y: 100, a: 0 },
  ],
  links: [{ id: 'wire', from: 'button', to: 'gate', length: 0, type: 'wire' }],
};
function press(live: Body[], tick: number) {
  expect(applySwitchEvent(live, { tick, partId: 'button', on: true })).toBe(true);
}
function advance(live: Body[], high: boolean) {
  stepSpatial(live, design.links);
  expect(hasSignal(live, 'button')).toBe(high);
  expect(hasSignal(live, 'gate')).toBe(!high);
}

describe('Spatial pulse button', () => {
  it('starts low, emits exactly six high ticks, and restarts on another press', () => {
    expect(spatialDesignIssue(design)).toBeUndefined();
    const live = bodies(design);
    advance(live, false);
    press(live, 1);
    expect(hasSignal(live, 'button')).toBe(false);
    for (let i = 0; i < 3; i++) advance(live, true);
    expect(applySwitchEvent(live, { tick: 4, partId: 'button', on: false })).toBe(false);
    press(live, 4);
    for (let i = 0; i < 6; i++) advance(live, true);
    expect(remainingPulseTicks(live, 'button')).toBe(0);
    advance(live, false);
    expect(wasSignalActive(live, 'button')).toBe(true);
    advance(bodies(design), false);
  });
  it('restores queued presses, mid-pulse state, and the final high tick', () => {
    const live = bodies(design);
    advance(live, false);
    press(live, 1);
    const queued = takeSpatialSnapshot(live);
    for (let i = 0; i < 3; i++) advance(live, true);
    const middle = takeSpatialSnapshot(live);
    for (let i = 0; i < 3; i++) advance(live, true);
    const final = takeSpatialSnapshot(live);
    advance(live, false);
    for (const [bytes, remaining] of [
      [queued, 6],
      [middle, 3],
      [final, 0],
    ] as const) {
      const copy = bodies(design);
      restoreSpatialSnapshot(live, bytes);
      restoreSpatialSnapshot(copy, bytes.slice(), design.links);
      for (const items of [live, copy]) {
        expect(remainingPulseTicks(items, 'button')).toBe(remaining);
        expect(hasSignal(items, 'button')).toBe(remaining !== 6);
        for (let i = 0; i < remaining; i++) advance(items, true);
        advance(items, false);
      }
    }
  });
  it('rejects invalid button and non-switch state bytes without mutating a pending pulse', () => {
    const live = bodies(design);
    advance(live, false);
    press(live, 1);
    const invalid = takeSpatialSnapshot(live);
    const row = 3 + live.length;
    invalid[row] = 7;
    expect(() => restoreSpatialSnapshot(live, invalid)).toThrow('Invalid spatial button snapshot');
    invalid[row] = 6;
    invalid[row + 5] = 1;
    expect(() => restoreSpatialSnapshot(live, invalid)).toThrow('Invalid spatial switch snapshot');
    expect(remainingPulseTicks(live, 'button')).toBe(6);
    expect(hasSignal(live, 'button')).toBe(false);
  });
});
