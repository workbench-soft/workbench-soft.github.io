import { Matrix4, Quaternion, Vector3, type InstancedMesh } from 'three';
import { PARTS, type Part } from '../shared/machine.ts';
import type { Batch } from './gpu-batch-factory.ts';
import { beltShift } from './gpu-motion.ts';
import { quatToRender } from './spatial/types.ts';

const pose = new Matrix4();
const offset = new Matrix4();
const turn = new Quaternion();
const at = new Vector3();
const one = new Vector3(1, 1, 1);

function set(mesh: InstancedMesh, index: number, x: number, y: number, z: number) {
  mesh.setMatrixAt(index, offset.makeTranslation(x, y, z).premultiply(pose));
}

/**
 * Places a spatial part from `x, y, z` and its quaternion. The body is centred on the pose;
 * slats and mounts keep the offsets the planar view gives them, turned with the part.
 */
export function placeSpatial(batch: Batch, index: number, part: Part, playedMs: number) {
  turn.set(...quatToRender(part.q!));
  pose.compose(at.set(part.x, -part.y, part.z ?? 0), turn, one);
  set(batch.mesh, index, 0, 0, 0);
  const front = PARTS[part.kind].sphere ? 0 : batch.depth / 2;
  if (batch.detail) {
    const shift = batch.family === 'conveyor' ? beltShift(part.kind, playedMs) : 0;
    set(batch.detail, index, shift, 0, front + 2);
  }
  if (batch.mount) set(batch.mount, index, PARTS[part.kind].pivotOffset ?? 0, 0, -front - 2.5);
}
