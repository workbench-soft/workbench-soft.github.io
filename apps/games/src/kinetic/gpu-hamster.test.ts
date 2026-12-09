import { describe, expect, it } from 'vitest';
import { InstancedMesh, Matrix4, Scene, Vector3 } from 'three';
import { PartBatches } from './gpu-batches.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

describe('Lazy workshop meshes', () => {
  it('allocates only used types and keeps the hamster upright as its wheel rotates', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    expect(scene.children).toHaveLength(0);
    batches.update([part('wheel', 'hamster', 480, 300, 1)]);
    // Cage plus the upright body, face and two running feet pairs.
    expect(scene.children).toHaveLength(5);
    const [cage, hamster] = scene.children;
    const matrix = new Matrix4();
    if (!(cage instanceof InstancedMesh) || !(hamster instanceof InstancedMesh))
      throw Error('Expected instanced meshes');
    cage.getMatrixAt(0, matrix);
    expect(new Vector3(1, 0, 0).transformDirection(matrix).y).not.toBe(0);
    hamster.getMatrixAt(0, matrix);
    expect(new Vector3(1, 0, 0).transformDirection(matrix).y).toBeCloseTo(0);
    batches.update([]);
    expect(scene.children.every((mesh) => mesh instanceof InstancedMesh && mesh.count === 0)).toBe(true);
    batches.dispose();
  });
});
