import { Matrix3, Matrix4, Quaternion, Vector3 } from 'three';
import { OBB } from 'three/addons/math/OBB.js';
import type { DrawnMesh } from '../../shared/machine-drawn-path.ts';
import type { OverlapSolid } from '../../shared/spatial/drawn-overlap.ts';
import type { Quat, Vec3 } from './types.ts';

/** A part or a mission wall as an oriented box in the physics frame; S3D03 supplies the half sizes. */
export type Solid = {
  id: string;
  center: Vec3;
  half: Vec3;
  q: Quat;
  wall?: boolean;
  mesh?: DrawnMesh;
  ball?: boolean;
  nail?: boolean;
};

function rotation(q: Quat) {
  return new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(new Quaternion(...q)));
}

const at = ([x, y, z]: Vec3) => ({ x, y, z });

/** The same solid as the server's placement rule reads it. */
export function overlapSolid({ center, half, q, mesh, ball }: Solid): OverlapSolid {
  return { center: at(center), half: at(half), q: { x: q[0], y: q[1], z: q[2], w: q[3] }, mesh, ball };
}

/** Oriented box of a solid; `shrink` pulls each face in, so touching faces don't count as overlap. */
export function orientedBox(solid: Solid, shrink = 0): OBB {
  const half = new Vector3(...solid.half.map((h) => Math.max(0, h - shrink)));
  return new OBB(new Vector3(...solid.center), half, rotation(solid.q));
}

/** Half size of the axis-aligned box around a turned solid. */
export function extents(solid: Pick<Solid, 'half' | 'q'>): Vec3 {
  const m = rotation(solid.q).elements;
  const [hx, hy, hz] = solid.half;
  // Matrix3 stores columns: elements[row + 3 * column].
  const along = (row: number) => Math.abs(m[row]) * hx + Math.abs(m[row + 3]) * hy + Math.abs(m[row + 6]) * hz;
  return [along(0), along(1), along(2)];
}

export function bounds(solid: Solid): { min: Vec3; max: Vec3 } {
  const e = extents(solid);
  const [x, y, z] = solid.center;
  return { min: [x - e[0], y - e[1], z - e[2]], max: [x + e[0], y + e[1], z + e[2]] };
}
