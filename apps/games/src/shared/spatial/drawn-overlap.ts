import type { DrawnMesh } from '../machine-drawn-path.ts';
import { sub, type V3 } from '../machine-tunnel-frame.ts';
import { strokeBoxOverlap } from '../spatial-stroke/stroke-box-overlap.ts';
import { meshInFrame } from '../spatial-stroke/stroke-volume-frame.ts';
import { boxesOverlap, type OrientedBox } from './oriented-overlap.ts';
import { triangleDistance } from './triangle-distance.ts';

/** A part or a wall. `mesh` is the real shape of a drawn chute; a `ball` is round inside its box. */
export type OverlapSolid = OrientedBox & { mesh?: DrawnMesh; ball?: boolean };
type Chute = OrientedBox & { mesh: DrawnMesh };

function hitsBall({ center, q, mesh }: Chute, ball: OrientedBox, touch: number): boolean {
  const at: V3 = [ball.center.x, ball.center.y, ball.center.z];
  const points = meshInFrame(
    mesh,
    sub([center.x, center.y, center.z], at),
    [q.x, q.y, q.z, q.w],
    [0, 0, 0],
    [0, 0, 0, 1],
  );
  const reach = ball.half.x - touch;
  const { indices } = mesh;
  for (let i = 0; i < indices.length; i += 3)
    if (triangleDistance(points[indices[i]], points[indices[i + 1]], points[indices[i + 2]]) < reach) return true;
  return false;
}

function hitsBox({ center, q, mesh }: Chute, box: OrientedBox, touch: number): boolean {
  // Touching faces are free, but a body thinner than the allowance keeps its middle solid.
  const shrink = (half: number) => Math.max(half - touch, half / 2);
  const half = { x: shrink(box.half.x), y: shrink(box.half.y), z: shrink(box.half.z) };
  return strokeBoxOverlap(mesh, [center.x, center.y, center.z], [q.x, q.y, q.z, q.w], { ...box, half });
}

const isChute = (solid: OverlapSolid): solid is Chute => solid.mesh !== undefined;

/**
 * The placement rule of a spatial world, for the editor and the server.
 * Drawn chutes may cross each other: that is how two of them join into one track.
 */
export function solidsOverlap(a: OverlapSolid, b: OverlapSolid, touch: number): boolean {
  if (!boxesOverlap(a, b, touch)) return false;
  if (isChute(a)) return !isChute(b) && (b.ball ? hitsBall : hitsBox)(a, b, touch);
  return isChute(b) ? (a.ball ? hitsBall : hitsBox)(b, a, touch) : true;
}
