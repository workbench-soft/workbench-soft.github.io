import { BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Panel seams and an X brace, all within the existing crate face. */
export function crateDetail(width: number, height: number) {
  const pieces = [-1, 1].flatMap((side) => [
    new BoxGeometry(1.2, height * 0.86, 1).translate((side * width) / 5, 0, 0),
    new BoxGeometry(3, Math.min(width, height) * 0.94, 2)
      .rotateZ((side * Math.PI) / 4)
      .translate(0, 0, 0.8),
  ]);
  const detail = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return detail;
}
