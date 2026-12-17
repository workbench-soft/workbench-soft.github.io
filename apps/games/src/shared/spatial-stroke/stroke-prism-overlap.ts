import type { Quat } from '../machine-space.ts';
import type { Polygon } from '../machine-terrain-geometry.ts';
import { add, dot, scale, sub, type V3 } from '../machine-tunnel-frame.ts';
import type { StrokeMesh } from './stroke-mesh.ts';
import { meshEnclosesPoint, meshInFrame } from './stroke-volume-frame.ts';

export type PrismPlane = { normal: V3; offset: number };
export type StrokePrism = { origin: V3; pose: Quat; outline: Polygon; halfDepth: number };
const EPSILON = 1e-7;

export function prismPlanes(outline: Polygon, halfDepth: number) {
  const centre: V3 = [
    outline.reduce((sum, p) => sum + p[0], 0) / outline.length,
    outline.reduce((sum, p) => sum + p[1], 0) / outline.length,
    0,
  ];
  const planes: PrismPlane[] = [
    { normal: [0, 0, 1], offset: halfDepth },
    { normal: [0, 0, -1], offset: halfDepth },
  ];
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const size = Math.hypot(dx, dy);
    // The inner radius of an authored arc may be zero (coincident vertices).
    if (!size) continue;
    let normal: V3 = [dy / size, -dx / size, 0];
    const vertex: V3 = [a[0], a[1], 0];
    if (dot(normal, centre) > dot(normal, vertex)) normal = scale(normal, -1);
    planes.push({ normal, offset: dot(normal, vertex) });
  }
  return { centre, planes };
}

const distance = (point: V3, plane: PrismPlane) => dot(point, plane.normal) - plane.offset - EPSILON;

function clip(points: readonly V3[], plane: PrismPlane): V3[] {
  const inside: V3[] = [];
  let previous = points[points.length - 1];
  let before = distance(previous, plane);
  for (const point of points) {
    const after = distance(point, plane);
    if (before <= 0 !== after <= 0) {
      inside.push(add(previous, scale(sub(point, previous), before / (before - after))));
    }
    if (after <= 0) inside.push(point);
    previous = point;
    before = after;
  }
  return inside;
}

/** Clip the outline against inward unit planes to find a positive-volume core. */
function insetPrism(prism: StrokePrism, inset: number) {
  const solid = prismPlanes(prism.outline, prism.halfDepth);
  if (!(inset > 0) || prism.halfDepth <= inset) return solid;
  const planes = solid.planes.map(({ normal, offset }) => ({ normal, offset: offset - inset }));
  let polygon = prism.outline.map(([x, y]): V3 => [x, y, 0]);
  for (const plane of planes.slice(2)) {
    polygon = clip(polygon, plane);
    if (!polygon.length) return solid;
  }
  const centre = scale(
    polygon.reduce((sum, point) => add(sum, point), [0, 0, 0] as V3),
    1 / polygon.length,
  );
  // A collapsed or too thin core must not erase the authored barrier.
  return planes.some(({ normal, offset }) => dot(normal, centre) >= offset - EPSILON) ? solid : { centre, planes };
}

/** Exact contact by default; placement may inset a single convex solid, not a composed arc. */
export function strokePrismOverlap(mesh: StrokeMesh, origin: V3, pose: Quat, prism: StrokePrism, inset = 0): boolean {
  const { centre, planes } = insetPrism(prism, inset);
  const points = meshInFrame(mesh, origin, pose, prism.origin, prism.pose);
  if (planes.some((plane) => points.every((point) => distance(point, plane) > 0))) return false;
  for (let i = 0; i < mesh.indices.length; i += 3) {
    let polygon = [points[mesh.indices[i]], points[mesh.indices[i + 1]], points[mesh.indices[i + 2]]];
    for (const plane of planes) {
      polygon = clip(polygon, plane);
      if (!polygon.length) break;
    }
    if (polygon.length) return true;
  }
  return meshEnclosesPoint(points, mesh.indices, centre);
}
