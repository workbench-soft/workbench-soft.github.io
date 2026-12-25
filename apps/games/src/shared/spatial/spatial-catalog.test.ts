import { beforeAll, describe, expect, it } from 'vitest';
import { bodyDepth } from '../../kinetic/gpu-model-geometry.ts';
import { PARTS, type Blueprint, type Kind } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier, rapier } from './rapier-load.ts';
import { spatialDepth, spatialDesignIssue, spatialShape, spatialSupport } from './spatial-catalog.ts';
import { spatialColliders } from './spatial-shape.ts';

const kinds = Object.keys(PARTS) as Kind[];
const PX = 40;

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

// Half extents in px of one collider, turned about z only, as the catalogue outlines are.
function extents(desc: ReturnType<typeof spatialColliders>[number]) {
  const shape = desc.shape as unknown as { halfExtents?: any; radius?: number; halfHeight?: number };
  const t = desc.translation;
  const turn = 2 * Math.atan2(desc.rotation.z, desc.rotation.w);
  if (shape.halfExtents) {
    const { x, y, z } = shape.halfExtents;
    const [c, s] = [Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))];
    return { x: (Math.abs(t.x) + c * x + s * y) * PX, y: (Math.abs(t.y) + s * x + c * y) * PX, z: z * PX };
  }
  const r = shape.radius! * PX;
  return { x: r, y: r, z: shape.halfHeight === undefined ? r : shape.halfHeight * PX };
}

describe('spatial catalogue registry (S3D03)', () => {
  it('gives every kind colliders inside its W08 model, as deep as the model', () => {
    const outside = kinds.filter((kind) => {
      const spec = PARTS[kind];
      const colliders = spatialColliders(rapier(), kind, spec);
      const fits = (e: ReturnType<typeof extents>) =>
        e.x <= spec.w / 2 + 1 &&
        e.y <= (spec.sphere ? spec.w : spec.h) / 2 + 1 &&
        Math.abs(e.z - bodyDepth(kind) / 2) < 1e-3;
      return !colliders.length || spatialDepth(spec) !== bodyDepth(kind) || !colliders.map(extents).every(fits);
    });
    expect(outside).toEqual([]);
  });

  it('maps spheres to balls and other round parts to cylinders', () => {
    expect(spatialShape(PARTS.ball)).toBe('ball');
    expect(spatialShape(PARTS.gearDrive)).toBe('cylinder');
    expect(spatialShape(PARTS.crate)).toBe('box');
  });

  it('marks kinds with planar-only mechanisms as planned, with a reason', () => {
    const ready = ['ball', 'crate', 'domino', 'beam', 'seesaw', 'gearDrive', 'fan', 'softSpring'] as Kind[];
    expect(ready.filter((kind) => spatialSupport(kind).state !== 'ready')).toEqual([]);
    expect(spatialSupport('oneWayShelf')).toEqual({ state: 'ready' });
    expect(spatialSupport('sensor')).toEqual({ state: 'ready' });
    expect(spatialSupport('andGate')).toEqual({ state: 'ready' });
    expect(spatialSupport('timer')).toEqual({ state: 'ready' });
    expect(spatialSupport('setResetLatch')).toEqual({ state: 'ready' });
    expect(spatialSupport('manualButton')).toEqual({ state: 'ready' });
    expect(spatialSupport('tickRegister')).toEqual({ state: 'ready' });
    for (const sensor of ['contactSensor', 'limitSwitch', 'pressureSwitch'] as const)
      expect(spatialSupport(sensor)).toEqual({ state: 'ready' });
  });

  it('keeps parts out while their own behaviour is missing in 3D', () => {
    const inert = ['drumTreadmill', 'toyRoadster'] as const;
    for (const kind of inert) expect(spatialSupport(kind)).toEqual({ state: 'planned', reason: 'device' });
    const working =
      'nail plank candle brickPanel cannon toaster wallSocket bellows mouse curtain kettle scissors pipeBend basket goalBox vase beltFan airValve pneumaticLift rackRail ratchetPulley chainBead liftingBlock slackRatioLift';
    for (const kind of working.split(' ') as Kind[]) expect(spatialSupport(kind)).toEqual({ state: 'ready' });
  });

  it('names the first planned part or link of a design', () => {
    const base: Blueprint = {
      space: 'spatial',
      parts: [
        { id: 'b', kind: 'ball', x: 0, y: 0, a: 0 },
        { id: 'a', kind: 'gearDrive', x: 100, y: 0, a: 0 },
      ],
      links: [],
    };
    expect(spatialDesignIssue(base)).toBeUndefined();
    const parts = [...base.parts, { id: 'c', kind: 'toyRoadster' as const, x: 0, y: 90, a: 0 }];
    expect(spatialDesignIssue({ ...base, parts })).toEqual({ part: 'c', reason: 'device' });
    const links = [{ id: 'g', from: 'a', to: 'b', length: 100, type: 'gear' as const }];
    expect(spatialDesignIssue({ ...base, links })).toEqual({ link: 'g', reason: 'link' });
  });
});
