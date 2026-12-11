import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { LightProfile } from '../shared/machine-light-profile.ts';

function merged(pieces: BufferGeometry[]) {
  const result = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return result;
}
const disc = (r: number, x: number, y: number) =>
  new CylinderGeometry(r, r, 3, 18).rotateX(Math.PI / 2).translate(x, y, 2);

// Relief on each G10 part, kept inside the body so the 3D fit holds.
export function lightGeometry(light: LightProfile, w: number, h: number): BufferGeometry {
  switch (light.mode) {
    case 'laser':
      return merged([disc(h * 0.25, w / 2 - 6, 0)]);
    case 'torch':
      return merged([disc(h * 0.3, w / 2 - 6, 0), new BoxGeometry(w * 0.2, h * 0.16, 3).translate(0, -h * 0.4, 2)]);
    case 'sun':
      return merged([new BoxGeometry(2, h - 6, 3).translate(0, 0, 2), new BoxGeometry(w - 6, 2, 3).translate(0, 0, 2)]);
    case 'prism':
      return merged([new CylinderGeometry(w * 0.4, w * 0.4, 3, 3).rotateX(Math.PI / 2).translate(0, 2, 2)]);
    case 'sensor':
      return w > h * 2
        ? merged([-1, 0, 1].map((i) => new BoxGeometry(w * 0.24, h * 0.6, 3).translate(i * w * 0.3, 0, 2)))
        : merged([disc(Math.min(w, h) * 0.3, 0, 0)]);
    default:
      return merged([new BoxGeometry(w - 6, Math.max(2, h * 0.3), 2).translate(0, -h * 0.2, 2)]);
  }
}
