import { describe, expect, it } from 'vitest';
import { DynamicDrawUsage, InstancedMesh, Matrix4, Scene } from 'three';
import { PartBatches } from './gpu-batches.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

const meshes = (scene: Scene) => scene.children.filter((node): node is InstancedMesh => node instanceof InstancedMesh);
const prefix = (count: number, itemSize: number) => (count ? [{ start: 0, count: count * itemSize }] : []);

describe('GPU active instance uploads', () => {
  it('limits body, detail, mount and hamster updates to their active prefixes', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene, 'high');
    const parts = [
      part('crate-a', 'crate', 30, 40, 0),
      part('crate-b', 'crate', 70, 40, 0),
      part('conveyor', 'conveyor', 200, 80, 0),
      part('lever', 'lever', 280, 140, 0),
      part('hamster', 'hamster', 380, 160, 1),
    ];
    batches.update(parts);
    const nodes = meshes(scene);
    expect(nodes.length).toBeGreaterThanOrEqual(10);
    expect(nodes.every((mesh) => mesh.count > 0)).toBe(true);
    expect(nodes.map((mesh) => mesh.instanceMatrix.updateRanges)).toEqual(nodes.map((mesh) => prefix(mesh.count, 16)));
    const bodies = nodes.filter((mesh) => mesh.instanceColor !== null);
    expect(bodies).toHaveLength(4);
    expect(bodies.map((mesh) => mesh.instanceColor!.updateRanges)).toEqual(
      bodies.map((mesh) => prefix(mesh.count, 3)),
    );
    expect(bodies.every((mesh) => mesh.instanceColor!.usage === DynamicDrawUsage)).toBe(true);
    batches.dispose();
    expect(scene.children).toHaveLength(0);
  });

  it('replaces stale ranges on shrink and does not dirty empty batches', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const a = part('a', 'crate', 20, 30, 0);
    const b = part('b', 'crate', 80, 90, 0);
    batches.update([a, b]);
    const nodes = meshes(scene);
    const body = nodes.find((mesh) => mesh.instanceColor !== null)!;
    expect(body.instanceMatrix.updateRanges).toEqual(prefix(2, 16));
    batches.update([b]);
    expect(body.instanceMatrix.updateRanges).toEqual(prefix(1, 16));
    expect(body.instanceColor!.updateRanges).toEqual(prefix(1, 3));
    const versions = nodes.map((mesh) => mesh.instanceMatrix.version);
    const colorVersion = body.instanceColor!.version;
    batches.update([]);
    expect(nodes.map((mesh) => mesh.count)).toEqual(nodes.map(() => 0));
    expect(nodes.map((mesh) => mesh.instanceMatrix.updateRanges)).toEqual(nodes.map(() => []));
    expect(nodes.map((mesh) => mesh.instanceMatrix.version)).toEqual(versions);
    expect(body.instanceColor!.version).toBe(colorVersion);
    expect(body.instanceColor!.updateRanges).toEqual([]);
    batches.update([a, b]);
    const pose = new Matrix4();
    body.getMatrixAt(1, pose);
    expect(pose.elements.slice(12, 14)).toEqual([b.x, -b.y]);
    expect(body.instanceMatrix.updateRanges).toEqual(prefix(2, 16));
    expect(body.instanceColor!.updateRanges).toEqual(prefix(2, 3));
    batches.dispose();
  });

  it('bounds a single body update to 76 bytes after initial allocation', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    batches.update([part('ball', 'ball', 0, 0, 0)]);
    const mesh = meshes(scene)[0]!;
    const attributes = [mesh.instanceMatrix, mesh.instanceColor!];
    const bytes = attributes.reduce(
      (sum, attribute) =>
        sum + attribute.updateRanges.reduce((total, range) => total + range.count * attribute.array.BYTES_PER_ELEMENT, 0),
      0,
    );
    expect(bytes).toBe(76);
    expect(attributes.reduce((sum, attribute) => sum + attribute.array.byteLength, 0)).toBeGreaterThan(bytes * 200);
    batches.dispose();
  });
});
