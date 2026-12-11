import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { AnimalProfile } from '../shared/machine-animal-profile.ts';

function merged(pieces: BufferGeometry[]) {
  const result = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return result;
}
const disc = (r: number, x: number, y: number) =>
  new CylinderGeometry(r, r, 3, 14).rotateX(Math.PI / 2).translate(x, y, 2);

// Relief on each G06 part, kept inside the body so the 3D fit holds.
export function animalGeometry(animal: AnimalProfile, w: number, h: number): BufferGeometry {
  switch (animal.mode) {
    case 'mouse':
    case 'cat':
    case 'lizard':
      return merged([
        disc(Math.min(3, h * 0.15), w * 0.36, -h * 0.1),
        new BoxGeometry(w * 0.12, 2, 3).translate(w * 0.3, -h * 0.4, 2),
      ]);
    case 'monkey':
      return merged([disc(w * 0.3, 0, 0), disc(w * 0.1, 0, -h * 0.38)]);
    case 'curtain':
      return merged([-w * 0.25, w * 0.25].map((x) => new BoxGeometry(2, h - 8, 3).translate(x, 0, 2)));
    case 'pedestrian':
      return merged([disc(w * 0.28, 0, -h * 0.34)]);
    case 'food':
      return merged([new BoxGeometry(w - 4, 2, 3).translate(0, -h * 0.3, 2)]);
    default:
      return merged([new BoxGeometry(w * 0.3, h * 0.5, 3).translate(w * 0.3, 0, 2)]);
  }
}
