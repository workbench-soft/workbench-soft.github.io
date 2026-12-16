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

function fixture(kind: Kind, switchOn = true): Blueprint {
  return {
    space: 'spatial',
    parts: [
      { id: 'motor', kind, x: 400, y: 300, z: 120, a: 0, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] },
      { id: 'input', kind: 'manualSwitch', x: 100, y: 100, z: 120, a: 0, switchOn },
    ],
    links: [{ id: 'power', from: 'input', to: 'motor', type: 'wire', length: 0 }],
  };
}

function advance(live: Body[], design: Blueprint, ticks: number) {
  for (let t = 0; t < ticks; t++) stepSpatial(live, design.links);
  return spatialSimulation(live).entries.find(({ model }) => model.id === 'motor')!.body;
}

describe('spatial powered motors and fields', () => {
  it.each(['switchedHamster', 'switchedWheel'] as const)(
    'turns %s about its local axis and stops immediately on LOW',
    (kind) => {
      const design = fixture(kind);
      expect(spatialDesignIssue(design)).toBeUndefined();
      const live = bodies(design);
      const motor = advance(live, design, 18);
      expect(motor.angvel().x).toBeLessThan(-2);
      expect(motor.angvel().z).toBeCloseTo(0, 4);
      expect(positionHash(live)).not.toBe(positionHash(bodies(design)));
      expect(live[0].z).toBeCloseTo(120, 3);
      applySwitchEvent(live, { tick: 18, partId: 'input', on: false });
      advance(live, design, 1);
      expect(motor.angvel()).toMatchObject({ x: 0, y: 0, z: 0 });
      const unconnected = { ...design, links: [] };
      expect(advance(bodies(unconnected), unconnected, 18).angvel()).toMatchObject({ x: 0, y: 0, z: 0 });
    },
  );

  it('continues a restored powered motor at the same speed and pose', () => {
    const design = fixture('switchedWheel');
    const live = bodies(design);
    advance(live, design, 23);
    const snapshot = takeSpatialSnapshot(live);
    advance(live, design, 30);
    const restored = bodies(design);
    restoreSpatialSnapshot(restored, snapshot, design.links);
    advance(restored, design, 30);
    expect(positionHash(restored)).toBe(positionHash(live));
  });

  it.each([
    ['switchedNarrowFan', 'steel', -1],
    ['switchedSteelMagnet', 'steel', 1],
    ['switchedSteelRepeller', 'steel', -1],
    ['switchedIronRepeller', 'weight', -1],
  ] as const)('only applies %s while powered', (kind, cargo, direction) => {
    const design = fixture(kind);
    design.parts.push({ id: 'load', kind: cargo, x: 400, y: 300, z: 40, a: 0 });
    expect(spatialDesignIssue(design)).toBeUndefined();
    const driven = bodies(design);
    const idle = bodies(design);
    applySwitchEvent(idle, { tick: 0, partId: 'input', on: false });
    advance(driven, design, 15);
    advance(idle, design, 15);
    expect((driven[2].z! - idle[2].z!) * direction).toBeGreaterThan(1);
  });
});
