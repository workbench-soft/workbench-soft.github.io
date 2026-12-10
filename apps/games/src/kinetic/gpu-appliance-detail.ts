import { BoxGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ApplianceProfile } from '../shared/machine-appliance-profile.ts';
import { LAMP_SHADE } from '../shared/machine-light-sources.ts';

function merged(pieces: BufferGeometry[]) {
  const result = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return result;
}
const plug = (x: number, y: number) => new CylinderGeometry(5, 5, 4, 14).rotateX(Math.PI / 2).translate(x, y, 3);

// A desk lamp: base, stem, a shade facing +x and the pull cord. Symmetric in depth, so a
// mirrored lamp turns about its vertical axis and keeps the shade in front.
function lampGeometry(w: number, h: number) {
  const [sx, sy] = [LAMP_SHADE.x * w, -LAMP_SHADE.y * h];
  return merged([
    new BoxGeometry(w * 0.8, h * 0.1, 8).translate(0, -h * 0.41, 0),
    new BoxGeometry(w * 0.08, h * 0.7, 4).translate(-w * 0.2, 0, 0),
    new CylinderGeometry(w * 0.08, w * 0.2, w * 0.38, 16).rotateZ(Math.PI / 2 - LAMP_SHADE.tilt).translate(sx, sy, 0),
    new BoxGeometry(1.5, h * 0.3, 1.5).translate(sx, 0, 0),
  ]);
}

// Relief on each G08 appliance: outlets, lamp shade, toaster slot, nozzle, beaters or coil.
export function applianceGeometry(profile: ApplianceProfile, w: number, h: number): BufferGeometry {
  switch (profile.mode) {
    case 'socket':
      return merged([plug(0, h * 0.18), new BoxGeometry(w * 0.44, h * 0.18, 6).translate(0, -h * 0.3, 3)]);
    case 'strip':
      return merged([-1, 0, 1].map((i) => plug(i * w * 0.28, 0)));
    case 'lamp':
      return lampGeometry(w, h);
    case 'toaster':
      return merged([
        new BoxGeometry(w * 0.64, h * 0.1, 8).translate(0, -h * 0.37, 2),
        new BoxGeometry(w * 0.1, h * 0.12, 6).translate(w * 0.45, 0, 3),
      ]);
    case 'vacuum':
      return merged([
        new CylinderGeometry(h * 0.45, h * 0.3, w * 0.12, 16)
          .rotateZ(Math.PI / 2)
          .scale(1, 1, 0.4)
          .translate(w * 0.42, 0, 2),
        ...[-2, -1, 0, 1].map((i) => new BoxGeometry(w * 0.04, h * 0.6, 6).translate(i * w * 0.12, 0, 2)),
      ]);
    case 'mixer':
      return merged([0, Math.PI / 2].map((a) => new TorusGeometry(w * 0.24, 2, 6, 16).rotateY(a).translate(0, 0, 6)));
    default:
      return merged([1, 2, 3].map((i) => new TorusGeometry(w * (0.1 + i * 0.08), 1.5, 6, 20)));
  }
}
