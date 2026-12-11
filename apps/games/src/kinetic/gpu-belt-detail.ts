import { BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * The slats of one conveyor run: `1` the top run, `-1` the bottom run (y up).
 * The view shifts the top run along the belt and the bottom run back.
 */
export function beltSlats(w: number, h: number, run: 1 | -1) {
  const slats = Array.from({ length: 9 }, (_, i) =>
    new BoxGeometry(5, h * 0.3, 4).translate(((i - 4) * w) / 10, run * h * 0.19, 0),
  );
  const merged = mergeGeometries(slats);
  for (const slat of slats) slat.dispose();
  return merged;
}
