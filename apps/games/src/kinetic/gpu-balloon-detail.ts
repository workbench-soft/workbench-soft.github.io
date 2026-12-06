import { BoxGeometry, ConeGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function balloonGeometry(radius: number): BufferGeometry {
  const knot = new ConeGeometry(5, 8, 12).translate(0, -radius - 3, 0);
  const string = new BoxGeometry(1.5, 23, 1.5).translate(0, -radius - 18.5, 0);
  const geometry = mergeGeometries([knot, string]);
  knot.dispose();
  string.dispose();
  return geometry;
}
