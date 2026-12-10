import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { PartSpec } from '../shared/machine-materials.ts';
import type { PropProfile } from '../shared/machine-prop-profile.ts';

function merged(pieces: BufferGeometry[]) {
  const result = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return result;
}

const count = (w: number, gap: number) => Math.max(1, Math.floor(w / gap));

/** Relief of a G04 part in the 3D scene; undefined keeps the plain body. */
export function propGeometry(prop: PropProfile, spec: PartSpec): BufferGeometry | undefined {
  switch (prop.mode) {
    case 'pipe':
      if (!prop.flow) return undefined;
      return merged(
        Array.from({ length: count(spec.w, 36) }, (_, i) =>
          new BoxGeometry(14, 4, 4).rotateZ(Math.PI / 4).translate(-spec.w / 2 + 24 + i * 36, 0, 8),
        ),
      );
    case 'scatter':
      return merged(
        Array.from({ length: 6 }, (_, i) =>
          new CylinderGeometry(3, 3, 6, 8)
            .rotateX(Math.PI / 2)
            .translate(Math.cos((i * Math.PI) / 3) * spec.w * 0.28, Math.sin((i * Math.PI) / 3) * spec.w * 0.28, 6),
        ),
      );
    case 'fragile':
      if (!spec.fixed) return undefined;
      return merged(
        Array.from({ length: count(spec.w, spec.w / 6) - 1 }, (_, i) =>
          new BoxGeometry(2, spec.h, 2).translate(-spec.w / 2 + ((i + 1) * spec.w) / 6, 0, 6),
        ),
      );
    default:
      return undefined;
  }
}
