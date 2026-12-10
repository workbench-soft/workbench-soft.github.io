import { Ray, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { groupRefusal, refusal } from './overlap.ts';
import { GRID, land, pointerRay, restOn } from './ray.ts';
import { snapToFaces, snapToGrid, snapToPort } from './snap.ts';
import { bounds, extents, type Solid } from './solid.ts';
import { fromAngles } from './rotation.ts';
import { IDENTITY, type Vec3 } from './types.ts';
import { aimCamera, makeCamera } from './views.ts';

const space = { min: [-1000, -1000, -500], max: [1000, 1000, 500] } as const;
const box = (id: string, center: Vec3, half: Vec3 = [10, 10, 10], wall = false): Solid => ({
  id,
  center,
  half,
  q: IDENTITY,
  wall,
});

describe('spatial placement ray', () => {
  it('lands on the nearest surface, else on the grid at the current height', () => {
    const down = new Ray(new Vector3(0, -500, 0), new Vector3(0, 1, 0));
    const crate = { id: 'crate', min: [-20, 80, -20], max: [20, 100, 20] } as const;
    expect(land(down, [crate], 100)).toEqual({ point: [0, 80, 0], on: 'crate', normal: [0, -1, 0] });
    const aside = new Ray(new Vector3(200, -500, 0), new Vector3(0, 1, 0));
    expect(land(aside, [crate], 100)).toEqual({ point: [200, 100, 0], on: GRID, normal: [0, -1, 0] });
    expect(restOn(land(down, [crate], 100)!, [5, 5, 5])).toEqual([0, 75, 0]);
  });

  it('casts the pointer from the camera into the physics frame', () => {
    const camera = makeCamera('top');
    aimCamera(camera, { view: 'top', width: 800, height: 600, scale: 1, target: [40, 0, 30], yaw: 0, pitch: 0 });
    const ray = pointerRay(camera, 0, 0);
    expect(ray.direction.y).toBeCloseTo(1, 6);
    expect(ray.origin.x).toBeCloseTo(40, 6);
    expect(ray.origin.z).toBeCloseTo(30, 6);
  });
});

describe('spatial overlap', () => {
  it('lets a part rest on another but refuses a real overlap with the reason', () => {
    const floor = box('floor', [0, 20, 0], [100, 10, 100]);
    expect(refusal(box('ball', [0, 0, 0]), [floor], space)).toBeNull();
    expect(refusal(box('ball', [0, 5, 0]), [floor], space)).toEqual({ reason: 'part', id: 'floor' });
    expect(refusal(box('ball', [0, 5, 0]), [floor, box('w', [5, 5, 0], [10, 10, 10], true)], space)).toEqual({
      reason: 'wall',
      id: 'w',
    });
    expect(refusal(box('ball', [0, 0, 495]), [], space)).toEqual({ reason: 'bounds' });
  });

  it('turns the box before testing, so a diagonal beam clears a corner it would hit straight', () => {
    const beam = { ...box('beam', [0, 0, 0], [40, 2, 2]), q: fromAngles({ yaw: 0, pitch: 0, roll: 45 }) };
    expect(extents(beam)[0]).toBeCloseTo(29.698, 2);
    expect(refusal(beam, [box('post', [36, 0, 0], [4, 4, 4])], space)).toBeNull();
    expect(refusal({ ...beam, q: IDENTITY }, [box('post', [36, 0, 0], [4, 4, 4])], space)).not.toBeNull();
  });

  it('checks a moved group against the rest only', () => {
    const group = [box('a', [0, 0, 0]), box('b', [15, 0, 0])];
    expect(groupRefusal(group, [...group, box('c', [100, 0, 0])], space)).toBeNull();
    expect(groupRefusal(group, [...group, box('c', [30, 0, 0])], space)).toMatchObject({ member: 'b', id: 'c' });
  });
});

describe('spatial snap', () => {
  it('snaps to the grid on three axes and to nearby ports in depth', () => {
    expect(snapToGrid([7, -9, 23], 8)).toEqual([8, -8, 24]);
    const ports = [{ id: 'axle', at: [0, 0, 40] as const }];
    expect(snapToPort([2, 1, 37], ports, 6)).toEqual({ point: [0, 0, 40], port: 'axle' });
    expect(snapToPort([2, 1, 30], ports, 6)).toEqual({ point: [2, 1, 30] });
  });

  it('lays a face flush with a neighbour within reach', () => {
    const moving = bounds(box('m', [23, 0, 0]));
    expect(snapToFaces(moving, [bounds(box('n', [0, 0, 0]))], 5)).toEqual([-3, 0, 0]);
    expect(snapToFaces(moving, [bounds(box('far', [0, 0, 300]))], 5)).toEqual([0, 0, 0]);
  });
});
