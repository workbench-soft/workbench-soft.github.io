import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { AirProfile } from '../shared/machine-air-profile.ts';

function merged(pieces: BufferGeometry[]) {
  const result = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return result;
}

// Relief on each G09 part, kept inside the body so the 3D fit holds.
export function airGeometry(air: AirProfile, w: number, h: number): BufferGeometry {
  switch (air.mode) {
    case 'bellows':
      return merged([-1, 0, 1].map((i) => new BoxGeometry(3, h - 6, 3).translate(i * w * 0.25, 0, 2)));
    case 'hot':
      return merged([new BoxGeometry(w * 0.2, h * 0.12, 3).translate(0, h * 0.36, 2)]);
    case 'kettle':
      return merged([
        new BoxGeometry(w * 0.6, 2, 3).translate(0, -h * 0.3, 2),
        new CylinderGeometry(w * 0.08, w * 0.08, 3, 12).rotateX(Math.PI / 2).translate(0, -h * 0.42, 2),
      ]);
  }
}
