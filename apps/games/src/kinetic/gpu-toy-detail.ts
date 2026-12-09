import { BoxGeometry, CylinderGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ToyProfile } from '../shared/machine-toy-profile.ts';

export function toyGeometry(profile: ToyProfile) {
  if (profile.mode === 'jump') return new BoxGeometry(38, 5, 3).translate(0, -7, 0);
  const wheels = [-profile.axleX, profile.axleX].map((x) =>
    new CylinderGeometry(profile.radius, profile.radius, 9, 16).rotateX(Math.PI / 2).translate(x, -profile.axleY, 0),
  );
  const result = mergeGeometries(wheels);
  for (const wheel of wheels) wheel.dispose();
  return result;
}
