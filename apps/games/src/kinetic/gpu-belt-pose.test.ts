import { describe, expect, it } from 'vitest';
import { InstancedMesh, Matrix4, Scene } from 'three';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { Part } from '../shared/machine.ts';
import { PartBatches } from './gpu-batches.ts';
import { beltShift } from './gpu-motion.ts';

function yPositions(mesh: InstancedMesh) {
  const matrix = new Matrix4();
  return [0, 1].map((index) => {
    mesh.getMatrixAt(index, matrix);
    return matrix.elements[13]!;
  });
}

describe('Shaped spatial conveyor motion', () => {
  it.each([
    { size: 600, flip: false },
    { size: 40, flip: true },
  ])('matches planar slat motion for $size px and mirror=$flip', ({ size, flip }) => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const flat = { ...part('flat', 'conveyor', 200, 100, Math.PI / 2), size, flip };
    const spatial: Part = { ...flat, id: 'spatial', q: [0, 0, Math.SQRT1_2, Math.SQRT1_2], z: 0 };
    batches.update([flat, spatial], { playedMs: 0 });
    const [, top, bottom] = scene.children as InstancedMesh[];
    const beforeTop = yPositions(top!);
    const beforeBottom = yPositions(bottom!);
    batches.update([flat, spatial], { playedMs: 30 });
    const topDelta = yPositions(top!).map((y, i) => y - beforeTop[i]!);
    const bottomDelta = yPositions(bottom!).map((y, i) => y - beforeBottom[i]!);
    const shift = beltShift(flat, 30);
    expect(Math.abs(shift)).toBeGreaterThan(0);
    expect(topDelta[0]).toBeCloseTo(-shift);
    expect(topDelta[1]).toBeCloseTo(-shift);
    expect(bottomDelta[0]).toBeCloseTo(shift);
    expect(bottomDelta[1]).toBeCloseTo(shift);
    batches.dispose();
  });
});
