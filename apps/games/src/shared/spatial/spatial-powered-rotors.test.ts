import { beforeAll, describe, expect, it } from 'vitest';
import { applySwitchEvent } from '../machine-run-switch-events.ts';
import { bodies, type Blueprint, type Body, type Kind } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function fixture(kind: Kind, driveTorque = 80): Blueprint {
  return {
    space: 'spatial',
    parts: [
      { id: 'rotor', kind, x: 400, y: 300, z: 120, a: 0, driveTorque, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] },
      { id: 'power', kind: 'manualSwitch', x: 120, y: 100, z: 120, a: 0, switchOn: false },
    ],
    links: [{ id: 'wire', from: 'power', to: 'rotor', type: 'wire', length: 0 }],
  };
}

function advance(live: Body[], design: Blueprint, ticks: number) {
  for (let i = 0; i < ticks; i++) stepSpatial(live, design.links);
  return spatialSimulation(live)
    .entries.find(({ model }) => model.id === 'rotor')!
    .body.angvel();
}

const power = (live: Body[], tick: number, on: boolean) => applySwitchEvent(live, { tick, partId: 'power', on });

describe('powered transmission rotors in spatial worlds', () => {
  it.each([
    ['switchedGear', 1],
    ['switchedPulley', -1],
  ] as const)('drives %s about its own axle and coasts when power drops', (kind, sign) => {
    const design = fixture(kind);
    expect(spatialDesignIssue(design)).toBeUndefined();
    const live = bodies(design);
    expect(advance(live, design, 4).x).toBeCloseTo(0, 5);
    power(live, 4, true);
    const running = advance(live, design, 30);
    expect(running.x * sign).toBeGreaterThan(0.8);
    expect(running.z).toBeCloseTo(0, 4);
    power(live, 34, false);
    const coast = advance(live, design, 20);
    expect(coast.x * sign).toBeGreaterThan(0.5);
    expect(Math.abs(coast.x)).toBeLessThan(Math.abs(running.x));
  });

  it('uses the part’s torque bound and resumes the same powered joint after restore', () => {
    const weak = fixture('switchedGear', 4);
    const strong = fixture('switchedGear', 80);
    const a = bodies(weak);
    const b = bodies(strong);
    power(a, 0, true);
    power(b, 0, true);
    expect(advance(b, strong, 8).x).toBeGreaterThan(advance(a, weak, 8).x + 0.1);
    const snapshot = takeSpatialSnapshot(b);
    const restored = bodies(strong);
    restoreSpatialSnapshot(restored, snapshot.slice(), strong.links);
    advance(b, strong, 40);
    advance(restored, strong, 40);
    expect(positionHash(restored)).toBe(positionHash(b));
    power(restored, 48, false);
    power(b, 48, false);
    advance(b, strong, 25);
    advance(restored, strong, 25);
    expect(positionHash(restored)).toBe(positionHash(b));
  });
});
