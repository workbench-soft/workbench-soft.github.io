import { describe, expect, it } from 'vitest';
import { InstancedMesh, Matrix4, Scene, Vector3 } from 'three';
import { PartBatches } from './gpu-batches.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

describe('Switched hamster rendering', () => {
  it('uses the same upright animal and rotating cage as the original', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    batches.update([part('wheel', 'switchedHamster', 480, 300, 1)]);
    // Cage plus the upright body, face and two running feet pairs.
    expect(scene.children).toHaveLength(5);
    const [cage, hamster] = scene.children;
    if (!(cage instanceof InstancedMesh) || !(hamster instanceof InstancedMesh))
      throw Error('Expected instanced meshes');
    const matrix = new Matrix4();
    cage.getMatrixAt(0, matrix);
    expect(new Vector3(1, 0, 0).transformDirection(matrix).y).not.toBe(0);
    hamster.getMatrixAt(0, matrix);
    expect(new Vector3(1, 0, 0).transformDirection(matrix).y).toBeCloseTo(0);
    batches.dispose();
  });
});
