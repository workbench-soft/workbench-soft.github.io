import { BoxGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Kind } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';

/** Raised 3D markings for G02 launchers and G03 strikers, inside the body box. Y points up. */
export function launcherGeometry(kind: Kind, spec: PartSpec): BufferGeometry | undefined {
  const { w, h } = spec;
  if (kind === 'cannon') {
    const bands = [-w / 6, w / 6].map((x) => new BoxGeometry(4, h, 6).translate(x, 0, 0));
    const muzzle = new BoxGeometry(6, h - 6, 6).translate(w / 2 - 3, 0, 0);
    const detail = mergeGeometries([...bands, muzzle]);
    for (const piece of [...bands, muzzle]) piece.dispose();
    return detail;
  }
  if (kind === 'toyGun') return new BoxGeometry(8, h - 6, 5).translate(w / 2 - 4, 0, 0);
  if (kind === 'springGlove') return new BoxGeometry(6, h - 8, 6).translate(w / 2 - 3, 0, 0);
  if (kind === 'latchHammer') return new BoxGeometry(22, h, 8).translate(w / 2 - 11, 0, 0);
  return undefined;
}
