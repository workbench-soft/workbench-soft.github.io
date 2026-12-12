import { describe, expect, it } from 'vitest';
import { Frustum, InstancedMesh, Matrix4, OrthographicCamera, Scene, Vector3 } from 'three';
import { PartBatches } from './gpu-batches.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

const meshes = (scene: Scene) => scene.children.filter((node): node is InstancedMesh => node instanceof InstancedMesh);
const body = (scene: Scene) => meshes(scene).find((mesh) => mesh.instanceColor !== null)!;

function frustum() {
  const camera = new OrthographicCamera(-100, 100, 100, -100, 1, 1000);
  camera.position.z = 400;
  camera.updateMatrixWorld();
  return new Frustum().setFromProjectionMatrix(
    new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
}

describe('Conservative instance visibility', () => {
  it('tracks all body, detail, mount and animal bounds as the parts move in and out of view', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const parts = [
      part('crate', 'crate', 0, 0),
      part('lever', 'lever', 0, 0),
      part('hamster', 'hamster', 0, 0),
    ];
    const camera = frustum();
    batches.update(parts);
    const nodes = meshes(scene);
    expect(nodes.length).toBeGreaterThanOrEqual(10);
    expect(nodes.every((mesh) => mesh.frustumCulled && mesh.visible && camera.intersectsObject(mesh))).toBe(true);
    batches.update(parts.map((p) => ({ ...p, x: 2000, a: Math.PI / 2 })));
    expect(nodes.every((mesh) => mesh.visible && !camera.intersectsObject(mesh))).toBe(true);
    batches.update(parts);
    expect(nodes.every((mesh) => camera.intersectsObject(mesh))).toBe(true);
    batches.dispose();
  });

  it('shrinks the bounds to the active instances and restores empty meshes on reuse', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const camera = frustum();
    const near = part('near', 'crate', 0, 0);
    const far = part('far', 'crate', 2000, 0);
    batches.update([near, far]);
    const nodes = meshes(scene);
    expect(nodes.every((mesh) => camera.intersectsObject(mesh))).toBe(true);
    batches.update([far]);
    expect(nodes.every((mesh) => !camera.intersectsObject(mesh))).toBe(true);
    batches.update([]);
    expect(nodes.every((mesh) => !mesh.visible && mesh.count === 0)).toBe(true);
    batches.update([near]);
    expect(nodes.every((mesh) => mesh.visible && camera.intersectsObject(mesh))).toBe(true);
    batches.dispose();
  });

  it('includes stretched geometry outside the nominal part footprint after a LOD swap', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const rail = { ...part('rail', 'rail', 340, 0), size: 600 };
    batches.update([rail], { scale: 1 });
    const mesh = body(scene);
    const near = mesh.geometry;
    const camera = frustum();
    expect(camera.intersectsObject(mesh)).toBe(true);
    batches.update([rail], { scale: 0.01 });
    expect(mesh.geometry).not.toBe(near);
    expect(camera.intersectsObject(mesh)).toBe(true);
    expect(mesh.boundingSphere!.containsPoint(new Vector3(40, 0, -7.5))).toBe(true);
    batches.dispose();
  });

  it('updates bounds for spatial quaternion poses and depth', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const p = part('spatial', 'crate', 0, 0);
    const q: NonNullable<typeof p.q> = [0, Math.SQRT1_2, 0, Math.SQRT1_2];
    batches.update([{ ...p, q, z: 100 }]);
    const mesh = body(scene);
    expect(mesh.boundingSphere!.containsPoint(new Vector3(0, 0, 100))).toBe(true);
    expect(frustum().intersectsObject(mesh)).toBe(true);
    batches.update([{ ...p, q, z: 900 }]);
    expect(mesh.boundingSphere!.containsPoint(new Vector3(0, 0, 900))).toBe(true);
    expect(frustum().intersectsObject(mesh)).toBe(false);
    batches.dispose();
  });
});
