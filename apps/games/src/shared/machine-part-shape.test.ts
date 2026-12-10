import { describe, expect, it } from 'vitest';
import { PARTS, bodies, isPart, type Kind, type Part } from './machine.ts';
import { mirrored, partLength, shapedSpec, snapSize, stretchAxis } from './machine-part-shape.ts';
import { instanceParameters } from './machine-instance-parameters.ts';
import { copyPart, hasMechanicalSettings, partSignature } from './machine-part-settings.ts';
import { collisionOverlap } from './machine-collision-overlap.ts';
import { step } from './machine-physics.ts';

const kinds = Object.keys(PARTS) as Kind[];

function finalY(parts: Part[]) {
  const live = bodies({ parts, links: [] });
  for (let tick = 0; tick < 90; tick++) step(live, []);
  return live.find((p) => p.id === 'ball')!.y;
}

describe('G13 stretchable parts', () => {
  it('stretches plain walls, ramps, beams and conveyors but not mechanisms or payloads', () => {
    for (const kind of ['wall', 'ramp', 'beam', 'longBeam', 'trampoline', 'conveyor', 'reverseBelt'] as Kind[])
      expect([kind, stretchAxis(kind)]).not.toEqual([kind, undefined]);
    expect(stretchAxis('wall')).toBe('h');
    for (const kind of ['ball', 'crate', 'wheel', 'paddle', 'peg', 'magnet'] as Kind[])
      expect([kind, stretchAxis(kind)]).toEqual([kind, undefined]);
    expect(kinds.filter((kind) => stretchAxis(kind)).length).toBeGreaterThan(10);
  });

  it('validates size and flip only where the kind stretches', () => {
    const ramp: Part = { id: 'r', kind: 'ramp', x: 0, y: 0, a: 0 };
    expect(isPart({ ...ramp, size: 300, flip: true })).toBe(true);
    expect(isPart({ ...ramp, size: 30 })).toBe(false);
    expect(isPart({ ...ramp, size: 601 })).toBe(false);
    expect(isPart({ ...ramp, size: 120.5 })).toBe(false);
    expect(isPart({ id: 'b', kind: 'ball', x: 0, y: 0, a: 0, size: 100 })).toBe(false);
    expect(instanceParameters('ramp').map((p) => p.key)).toEqual(['size', 'flip']);
  });

  it('keeps old signatures and lets missions use the shape fields', () => {
    const wall: Part = { id: 'w', kind: 'wall', x: 1, y: 2, a: 0 };
    expect(partSignature(wall)).toEqual(['w', 'wall', 1, 2, 0]);
    const sized = { ...wall, size: 200, flip: true };
    expect(copyPart(sized)).toEqual(sized);
    expect(hasMechanicalSettings(sized)).toBe(false);
  });

  it('sizes the collider and reverses a mirrored conveyor', () => {
    expect(shapedSpec({ kind: 'beam', size: 400 }).w).toBe(400);
    expect(shapedSpec({ kind: 'wall', size: 300 }).h).toBe(300);
    expect(shapedSpec({ kind: 'conveyor', flip: true }).belt).toBe(-(PARTS.conveyor.belt ?? 0));
    expect(partLength({ kind: 'beam' })).toBe(PARTS.beam.w);
    const beam: Part = { id: 'b', kind: 'beam', x: 0, y: 0, a: 0 };
    const ball: Part = { id: 'c', kind: 'ball', x: 190, y: 0, a: 0 };
    expect(collisionOverlap(beam, ball)).toBe(false);
    expect(collisionOverlap({ ...beam, size: 400 }, ball)).toBe(true);
  });

  it('snaps lengths to the grid and mirrors the pose', () => {
    expect(snapSize(123)).toBe(120);
    expect(snapSize(5)).toBe(40);
    expect(snapSize(9000)).toBe(600);
    const ramp = { id: 'r', kind: 'ramp' as const, x: 0, y: 0, a: 0.3 };
    expect(mirrored(ramp)).toEqual({ ...ramp, a: -0.3, flip: true });
    expect(mirrored(mirrored(ramp))).toEqual({ ...ramp, flip: false });
  });

  it('catches a ball on a stretched platform that the short one misses', () => {
    const ball: Part = { id: 'ball', kind: 'ball', x: 300, y: 100, a: 0 };
    const beam: Part = { id: 'beam', kind: 'beam', x: 100, y: 300, a: 0 };
    expect(finalY([ball, beam])).toBeGreaterThan(400);
    expect(finalY([ball, { ...beam, size: 600 }])).toBeLessThan(300);
  });
});
