import { Mesh, Scene } from 'three';
import { expect, it, vi } from 'vitest';
import { drawnChuteFixture } from '../shared/spatial/spatial-drawn-fixture.ts';
import { PartBatches } from './gpu-batches.ts';

it('draws each chute as its own mesh and rebuilds it only for a new path', () => {
  const scene = new Scene();
  const batches = new PartBatches(scene);
  const [chute, ball] = drawnChuteFixture.parts;
  const own = () => scene.children.filter((node) => node instanceof Mesh && !('isInstancedMesh' in node)) as Mesh[];
  batches.update([chute, ball]);
  const [mesh] = own();
  expect(mesh.position.toArray()).toEqual([chute.x, -chute.y, chute.z]);
  batches.update([{ ...chute, x: 500 }, ball]);
  expect(own()).toEqual([mesh]);
  expect(mesh.position.x).toBe(500);
  const freed = vi.spyOn(mesh.geometry, 'dispose');
  batches.update([{ ...chute, path: structuredClone(chute.path) }]);
  expect(own()).toHaveLength(1);
  expect(freed).toHaveBeenCalledOnce();
  batches.update([ball]);
  expect(own()).toEqual([]);
  batches.dispose();
  expect(scene.children).toEqual([]);
});
