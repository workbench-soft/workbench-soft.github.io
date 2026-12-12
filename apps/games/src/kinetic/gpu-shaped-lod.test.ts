import { describe, expect, it } from 'vitest';
import { InstancedMesh, Scene } from 'three';
import { PartBatches } from './gpu-batches.ts';
import { detailLevel } from './gpu-motion.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

const body = (scene: Scene) => scene.children.find(
  (node): node is InstancedMesh => node instanceof InstancedMesh && node.instanceColor !== null,
)!;

describe('Actual-size model detail', () => {
  it('uses near detail on a stretched rail even when its nominal size would be far', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const rail = { ...part('long', 'rail', 0, 0), size: 600 };
    batches.update([rail], { scale: 1 });
    const mesh = body(scene);
    const near = mesh.geometry;
    expect(detailLevel('rail', 0.1)).toBe('far');
    batches.update([rail], { scale: 0.1 });
    expect(mesh.geometry).toBe(near);
    batches.update([rail], { scale: 0.01 });
    expect(mesh.geometry).not.toBe(near);
    batches.dispose();
  });

  it('uses the largest active instance and resets detail after shrinking or skipping it', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const long = { ...part('long', 'rail', 0, 0), size: 600 };
    const short = { ...part('short', 'rail', 0, 0), size: 40 };
    batches.update([long], { scale: 1 });
    const mesh = body(scene);
    const near = mesh.geometry;
    batches.update([short, long], { scale: 0.3 });
    expect(mesh.geometry).toBe(near);
    expect(mesh.count).toBe(2);
    batches.update([short, long], { scale: 0.3, skip: new Set([long.id]) });
    const far = mesh.geometry;
    expect(far).not.toBe(near);
    expect(mesh.count).toBe(1);
    batches.update([]);
    batches.update([short], { scale: 0.3 });
    expect(mesh.geometry).toBe(far);
    batches.update([long, short], { scale: 0.3 });
    expect(mesh.geometry).toBe(near);
    expect(mesh.count).toBe(2);
    batches.dispose();
  });

  it('applies actual-size detail selection to spatial quaternion poses', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const rail = part('spatial', 'rail', 0, 0);
    const q: NonNullable<typeof rail.q> = [0, 0, Math.SQRT1_2, Math.SQRT1_2];
    const long = { ...rail, q, z: 100, size: 600 };
    batches.update([long], { scale: 1 });
    const mesh = body(scene);
    const near = mesh.geometry;
    batches.update([long], { scale: 0.1 });
    expect(mesh.geometry).toBe(near);
    batches.update([{ ...long, size: 40 }], { scale: 0.1 });
    expect(mesh.geometry).not.toBe(near);
    batches.dispose();
  });
});
