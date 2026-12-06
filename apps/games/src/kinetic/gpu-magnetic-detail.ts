import { BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Kind } from '../shared/machine.ts';
import { fieldProfile } from '../shared/machine-field-force.ts';

export function magneticGeometry(kind: Kind) {
  const pieces = [
    new BoxGeometry(10, 32, 5).translate(-12, 0, 0),
    new BoxGeometry(10, 32, 5).translate(12, 0, 0),
    new BoxGeometry(24, 8, 5).translate(0, -12, 0),
  ];
  if (fieldProfile(kind)?.polarity === 'repel') {
    for (const direction of [-1, 1]) {
      pieces.push(new BoxGeometry(8, 2, 6).translate(4 * direction, 3, 0));
      for (const slope of [-1, 1]) {
        pieces.push(
          new BoxGeometry(6, 2, 6)
            .rotateZ((slope * direction * Math.PI) / 4)
            .translate(6 * direction, 3 - slope * 2, 0),
        );
      }
    }
  }
  const detail = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return detail;
}
