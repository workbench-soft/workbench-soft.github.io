import { BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { FixtureBox } from '../shared/machine-compound-geometry.ts';

export function compoundGeometry(fixtures: readonly FixtureBox[], depth: number) {
  const pieces = fixtures.map(({ x, y, w, h, angle }) =>
    new BoxGeometry(w, h, depth).rotateZ(-angle).translate(x, -y, 0),
  );
  const combined = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return combined;
}
