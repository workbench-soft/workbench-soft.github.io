import { describe, expect, it } from 'vitest';
import { InstancedMesh, Matrix4, Scene, Vector3 } from 'three';
import { PARTS } from '../shared/machine.ts';
import { PartBatches } from './gpu-batches.ts';
import { beltShift, detailLevel, FAR_PIXELS, hamsterStride } from './gpu-motion.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

const position = (mesh: InstancedMesh, index = 0) => {
  const matrix = new Matrix4();
  mesh.getMatrixAt(index, matrix);
  return new Vector3().setFromMatrixPosition(matrix);
};

describe('Level of detail and mechanism motion', () => {
  it('switches a kind to its far silhouette only when it is a few pixels wide', () => {
    const size = Math.max(PARTS.crate.w, PARTS.crate.h);
    expect(detailLevel('crate', 1)).toBe('near');
    expect(detailLevel('crate', (FAR_PIXELS - 1) / size)).toBe('far');
    const scene = new Scene();
    const batches = new PartBatches(scene, 'high');
    batches.update([part('c', 'crate', 100, 100, 0)], { scale: 1 });
    const mesh = scene.children[0] as InstancedMesh;
    const near = mesh.geometry;
    batches.update([part('c', 'crate', 100, 100, 0)], { scale: 0.2 });
    expect(mesh.geometry).not.toBe(near);
    expect(mesh.geometry.getAttribute('position').count).toBeLessThan(near.getAttribute('position').count);
    batches.update([part('c', 'crate', 100, 100, 0)], { scale: 1 });
    expect(mesh.geometry).toBe(near);
    batches.dispose();
  });

  it('scrolls conveyor slats only with played time, inside the belt ends, in the belt direction', () => {
    const spacing = PARTS.conveyor.w / 10;
    expect(beltShift('conveyor', 0)).toBe(0);
    expect(beltShift('conveyor', 100)).toBeGreaterThan(0);
    expect(beltShift('reverseBelt', 100)).toBeLessThan(0);
    for (let ms = 0; ms < 5000; ms += 37) expect(Math.abs(beltShift('conveyor', ms))).toBeLessThanOrEqual(spacing / 2);
    expect(beltShift('crate', 1000)).toBe(0);
    const scene = new Scene();
    const batches = new PartBatches(scene, 'medium');
    batches.update([part('b', 'conveyor', 300, 200, 0)], { playedMs: 0 });
    const slats = scene.children[1] as InstancedMesh;
    const start = position(slats).x;
    batches.update([part('b', 'conveyor', 300, 200, 0)], { playedMs: 150 });
    expect(position(slats).x).toBeGreaterThan(start);
    batches.update([part('b', 'conveyor', 300, 200, 0)], { playedMs: 150 });
    expect(position(slats).x).toBeCloseTo(start + beltShift('conveyor', 150));
    batches.dispose();
  });

  it('keeps the lever fulcrum upright beneath the pivot while the arm tilts', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene, 'low');
    batches.update([part('l', 'lever', 400, 300, 0.6)]);
    const mount = scene.children[2] as InstancedMesh;
    const matrix = new Matrix4();
    mount.getMatrixAt(0, matrix);
    expect(new Vector3(1, 0, 0).transformDirection(matrix).y).toBeCloseTo(0);
    expect(position(mount).z).toBeLessThan(-15);
    batches.dispose();
  });

  it('runs the hamster from the wheel angle, so a still wheel means still feet', () => {
    expect(hamsterStride(0)).toEqual({ swing: 0, lift: 1.5 });
    expect(hamsterStride(0.2).swing).not.toBe(0);
    const scene = new Scene();
    const batches = new PartBatches(scene, 'high');
    batches.update([part('h', 'hamster', 480, 300, 0.2)]);
    const [, , , front, back] = scene.children as InstancedMesh[];
    expect(position(front!).x - 480).toBeCloseTo(-(position(back!).x - 480));
    batches.dispose();
  });
});
