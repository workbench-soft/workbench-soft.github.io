import { Object3D, type InstancedMesh } from 'three';
import { writeInstanceMatrix } from './gpu-instance-upload.ts';

const transform = new Object3D();

/**
 * Writes one instance matrix: a position, a turn about the view axis and a scale.
 * A negative sx with sz = -1 turns the shape 180° about its vertical axis: a mirror
 * that keeps its relief in front.
 */
export function placeInstance(
  m: InstancedMesh,
  i: number,
  x: number,
  y: number,
  z: number,
  angle: number,
  sx = 1,
  sy = 1,
  sz = 1,
) {
  transform.position.set(x, y, z);
  transform.rotation.set(0, 0, angle);
  transform.scale.set(sx, sy, sz);
  transform.updateMatrix();
  writeInstanceMatrix(m, i, transform.matrix);
}
