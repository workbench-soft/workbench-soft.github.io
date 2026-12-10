import { BoxGeometry, ConeGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Kind } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';

function merged(pieces: BufferGeometry[]) {
  const detail = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return detail;
}

/** Raised 3D markings for G01 parts: wick, bands, hoops, fins, plunger, mortar and plank seams. */
export function fireGeometry(kind: Kind, spec: PartSpec): BufferGeometry | undefined {
  const { w, h } = spec;
  if (kind === 'candle') return new CylinderGeometry(1.2, 1.2, 7, 6).translate(0, h / 2 + 3, 0);
  if (kind === 'match') return new CylinderGeometry(5, 5, 6, 12).rotateX(Math.PI / 2).translate(w / 2 - 4, 0, 0);
  if (kind === 'dynamite') return merged([-w / 4, w / 4].map((x) => new BoxGeometry(4, h + 1, 5).translate(x, 0, 0)));
  if (kind === 'powderKeg') return merged([-h / 3, h / 3].map((y) => new BoxGeometry(w + 1, 3, 5).translate(0, y, 0)));
  if (kind === 'nitro') return new CylinderGeometry(w / 4, w / 4, 6, 12).translate(0, h / 2 + 3, 0);
  if (kind === 'rocket') {
    const fins = [-1, 1].map((side) => new BoxGeometry(7, 12, 3).translate((side * (w + 7)) / 2, h / 2 - 6, 0));
    return merged([new ConeGeometry(w / 2, 14, 12).translate(0, -h / 2 - 7, 0), ...fins]);
  }
  if (kind === 'detonator') {
    return merged([
      new BoxGeometry(4, 14, 4).translate(0, -h / 2 - 7, 0),
      new BoxGeometry(24, 5, 5).translate(0, -h / 2 - 16, 0),
    ]);
  }
  if (spec.breakable === 'brick') {
    const rows = Math.floor(h / 12) - 1;
    return merged(
      Array.from({ length: rows }, (_, i) => new BoxGeometry(w, 1.5, 4).translate(0, -h / 2 + 12 * (i + 1), 0)),
    );
  }
  if (spec.breakable === 'wood') return new BoxGeometry(1.5, h, 4);
  if (spec.fire?.role === 'fuse') return new BoxGeometry(w, h * 0.6, 4);
  if (spec.fire?.role === 'flint') return new BoxGeometry(w * 0.7, 3, 4).rotateZ(0.3);
  return undefined;
}
