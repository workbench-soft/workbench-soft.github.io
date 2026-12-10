import { BoxGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function combine(pieces: BufferGeometry[]) {
  const geometry = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return geometry;
}

export function cageGeometry() {
  const pieces: BufferGeometry[] = [
    new TorusGeometry(43, 3, 8, 36),
    new TorusGeometry(43, 3, 8, 36).translate(0, 0, -17),
  ];
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8;
    pieces.push(new BoxGeometry(4, 4, 20).translate(43 * Math.cos(angle), 43 * Math.sin(angle), -8));
  }
  return combine(pieces);
}

const ellipsoid = (x: number, y: number, z: number, sx: number, sy: number, sz: number) =>
  new SphereGeometry(1, 12, 8).scale(sx, sy, sz).translate(x, y, z);

export function hamsterGeometry() {
  const body = combine([
    ellipsoid(-6, -15, 0, 17, 12, 10),
    ellipsoid(11, -10, 1, 11, 10, 9),
    ellipsoid(5, 0, 3, 4, 5, 3),
    ellipsoid(16, 0, 3, 4, 5, 3),
    ellipsoid(-22, -12, 1, 3, 2.5, 2.5),
  ]);
  const features = combine([ellipsoid(15, -7, 9, 2, 2, 2), ellipsoid(21, -12, 5, 2.5, 2, 2)]);
  // Feet are separate so each pair can swing in opposite phase while the animal runs.
  const backFeet = ellipsoid(-13, -24, 3, 6, 3, 5);
  const frontFeet = ellipsoid(9, -24, 3, 6, 3, 5);
  return { body, features, frontFeet, backFeet };
}
