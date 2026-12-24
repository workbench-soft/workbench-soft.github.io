import { Matrix4, Quaternion, Vector3, type InstancedMesh } from 'three';
import { PARTS, type Part } from '../shared/machine.ts';
import { quatFromAngle } from '../shared/machine-space.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import type { Batch } from './gpu-batch-factory.ts';
import { writeInstanceMatrix } from './gpu-instance-upload.ts';
import { beltShift } from './gpu-motion.ts';
import { quatToRender } from './spatial/types.ts';

const pose = new Matrix4();
const offset = new Matrix4();
const turn = new Quaternion();
const at = new Vector3();
const size = new Vector3(1, 1, 1);

function set(mesh: InstancedMesh, index: number, x: number, y: number, z: number) {
  writeInstanceMatrix(mesh, index, offset.makeTranslation(x, y, z).premultiply(pose));
}

/**
 * Places a spatial part from `x, y, z` and its quaternion. The body is centred on the pose;
 * slats and mounts keep the offsets the planar view gives them, turned with the part.
 * A stretched part (G13) scales along its own axes.
 */
export function placeSpatial(batch: Batch, index: number, part: Part, playedMs: number, shaped = shapedSpec(part)) {
  turn.set(...quatToRender(part.q ?? quatFromAngle(part.a)));
  const spec = PARTS[part.kind];
  size.set(shaped.w / spec.w, shaped.h / spec.h, 1);
  pose.compose(at.set(part.x, -part.y, part.z ?? 0), turn, size);
  set(batch.mesh, index, 0, 0, 0);
  const front = spec.sphere ? 0 : batch.depth / 2;
  const belt = batch.family === 'conveyor';
  // beltShift is in shaped world units; the pose will apply its local scale.
  const shift = belt ? (beltShift(part, playedMs) * spec.w) / shaped.w : 0;
  if (batch.detail) set(batch.detail, index, shift, 0, front + 2);
  // A conveyor's bottom run moves back; a lever's stand sits behind the part.
  if (batch.mount) set(batch.mount, index, belt ? -shift : (spec.pivotOffset ?? 0), 0, belt ? front + 2 : -front - 2.5);
}
