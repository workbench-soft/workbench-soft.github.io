import { BoxGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { PartSpec } from '../shared/machine-materials.ts';

export function pivotGeometry(spec: PartSpec) {
  const pieces: BufferGeometry[] = [];
  if (spec.pivot) {
    pieces.push(new CylinderGeometry(8, 8, 7, 20).rotateX(Math.PI / 2).translate(spec.pivotOffset ?? 0, 0, 0));
  }
  if (spec.catapult) {
    // Torsion coil around the pin and an upright lip at the throwing end.
    pieces.push(new TorusGeometry(12, 2.5, 8, 20).translate(spec.pivotOffset ?? 0, 0, 0));
    pieces.push(new BoxGeometry(4, 10, 6).translate(spec.w / 2 - 6, -spec.h / 2 - 5, 0));
  }
  if (spec.massOffsetX !== undefined) {
    pieces.push(new CylinderGeometry(4, 4, 3, 12).rotateX(Math.PI / 2).translate(spec.massOffsetX, 0, 0));
  }
  if (pieces.length < 2) return pieces[0];
  const geometry = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return geometry;
}
