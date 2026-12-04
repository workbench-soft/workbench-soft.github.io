import { CylinderGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function winchGeometry(reversible: boolean): BufferGeometry {
  const spool = new CylinderGeometry(14, 14, 8, 24).rotateX(Math.PI / 2);
  if (!reversible) return spool;
  const ring = new TorusGeometry(8, 2, 8, 24).translate(0, 0, 5);
  const result = mergeGeometries([spool, ring]);
  spool.dispose();
  ring.dispose();
  return result;
}
