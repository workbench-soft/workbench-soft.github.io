import { describe, expect, it, vi } from 'vitest';
import { InstancedMesh, Scene } from 'three';
import { part } from '../shared/machine-puzzle-builder.ts';
import { PartBatches } from './gpu-batches.ts';

const meshes = (scene: Scene) => scene.children.filter((node): node is InstancedMesh => node instanceof InstancedMesh);
const versions = (nodes: InstancedMesh[]) =>
  nodes.map((node) => [node.instanceMatrix.version, node.instanceColor?.version]);
const consume = (nodes: InstancedMesh[]) => {
  for (const node of nodes) {
    node.instanceMatrix.clearUpdateRanges();
    node.instanceColor?.clearUpdateRanges();
  }
};

describe('Unchanged instance buffers', () => {
  it('retains unconsumed ranges, then skips unchanged matrices, colors and bounds', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const parts = [
      part('crate', 'crate', 10.1, 20.2, 0.3),
      part('belt', 'conveyor', 110, 20),
      part('lever', 'lever', 210, 20),
      part('animal', 'hamster', 310, 20),
    ];
    batches.update(parts);
    const nodes = meshes(scene);
    const first = versions(nodes);
    const pending = nodes.map((node) => node.instanceMatrix.updateRanges.slice());
    const bounds = nodes.map((node) => vi.spyOn(node, 'computeBoundingSphere'));
    batches.update(parts.map((p) => ({ ...p })));
    expect(versions(nodes)).toEqual(first);
    expect(nodes.map((node) => node.instanceMatrix.updateRanges)).toEqual(pending);
    consume(nodes);
    batches.update(parts);
    expect(versions(nodes)).toEqual(first);
    expect(nodes.every((node) => !node.instanceMatrix.updateRanges.length)).toBe(true);
    expect(bounds.every((spy) => spy.mock.calls.length === 0)).toBe(true);
    batches.dispose();
  });

  it('updates changed poses and animated details without retransmitting stable tints', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const parts = [
      part('crate', 'crate', 10, 20),
      part('belt', 'conveyor', 110, 20),
      part('animal', 'hamster', 210, 20),
    ];
    batches.update(parts);
    const nodes = meshes(scene);
    const first = versions(nodes);
    consume(nodes);
    parts[0]!.x += 5;
    parts[2]!.a = 0.3;
    batches.update(parts, { playedMs: 100 });
    expect(nodes.map((node) => node.instanceColor?.version)).toEqual(first.map((value) => value[1]));
    expect(nodes.filter((node, i) => node.instanceMatrix.version > first[i]![0]!).length).toBeGreaterThan(4);
    expect(nodes.filter((node, i) => node.instanceMatrix.version === first[i]![0]!).length).toBeGreaterThan(0);
    const crate = nodes[0]!;
    expect(crate.instanceMatrix.array[12]).toBe(15);
    batches.dispose();
  });

  it('updates a receiver tint and refreshes bounds on LOD change without moving its matrix', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene);
    const ball = part('ball', 'ball', 10, 20);
    batches.update([ball], { scale: 1 });
    const body = meshes(scene)[0]!;
    const matrix = body.instanceMatrix.version;
    const color = body.instanceColor!.version;
    const bounds = vi.spyOn(body, 'computeBoundingSphere');
    consume([body]);
    batches.update([{ ...ball, id: 'challenge-receiver-ball' }], { scale: 0.01 });
    expect(body.instanceMatrix.version).toBe(matrix);
    expect(body.instanceColor!.version).toBe(color + 1);
    expect(body.instanceColor!.updateRanges).toEqual([{ start: 0, count: 3 }]);
    expect(bounds).toHaveBeenCalledTimes(1);
    batches.dispose();
  });
});
