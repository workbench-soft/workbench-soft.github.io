import { BoxGeometry, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { PneumaticProfile } from '../shared/machine-pneumatic-profile.ts';

export function pneumaticGeometry(profile: PneumaticProfile) {
  if (profile.role === 'source') return new TorusGeometry(14, 3, 8, 20);
  const parts =
    profile.role === 'valve'
      ? [new BoxGeometry(30, 5, 6).rotateZ(Math.PI / 5), new BoxGeometry(30, 5, 6).rotateZ(-Math.PI / 5)]
      : [new BoxGeometry(8, 40, 6), new BoxGeometry(24, 5, 6).translate(9, 0, 0)];
  const merged = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return merged;
}
