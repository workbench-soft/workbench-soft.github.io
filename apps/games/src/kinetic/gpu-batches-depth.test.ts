import { type InstancedMesh, Matrix4, Scene, Vector3 } from 'three';
import { expect, it } from 'vitest';
import type { Kind } from '../shared/machine.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import { WALLED3D_MISSIONS } from '../shared/walled3d/missions.ts';
import { idOf } from '../shared/walled3d/outcome.ts';
import { PartBatches } from './gpu-batches.ts';

/** Where the first instance of each kind is drawn. */
function drawnAt(batches: PartBatches, scene: Scene, kind: Kind) {
  const before = new Set(scene.children);
  batches.update(levelBlueprint(idOf(WALLED3D_MISSIONS[6])).parts.filter((part) => part.kind === kind));
  const mesh = scene.children.find((node) => !before.has(node)) as InstancedMesh;
  const matrix = new Matrix4();
  mesh.getMatrixAt(0, matrix);
  return new Vector3().setFromMatrixPosition(matrix).toArray();
}

it('draws a given ball at its own depth in Edit, although the level stores no turn for it', () => {
  const scene = new Scene();
  const batches = new PartBatches(scene);
  expect(drawnAt(batches, scene, 'ball')).toEqual([200, -120, -100]);
  expect(drawnAt(batches, scene, 'steel')).toEqual([200, -300, 100]);
  batches.dispose();
});
