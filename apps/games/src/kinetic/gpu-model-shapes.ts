import {
  BoxGeometry,
  CylinderGeometry,
  LatheGeometry,
  Shape,
  ExtrudeGeometry,
  Vector2,
  type BufferGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

/** Retain attribute seams and triangle order when removing duplicate vertices. */
function indexedGeometry(geometry: BufferGeometry) {
  if (geometry.index) return geometry;
  const indexed = mergeVertices(geometry, 0.000001);
  geometry.dispose();
  return indexed;
}

/** Procedural toy-workshop shapes. Every body stays inside its part footprint and depth. */
export function merge(pieces: BufferGeometry[]) {
  const indexed = pieces.map(indexedGeometry);
  try {
    return mergeGeometries(indexed);
  } finally {
    for (const piece of indexed) piece.dispose();
  }
}

export function bevelledBlock(w: number, h: number, depth: number, segments: number) {
  const radius = Math.min(3, Math.min(w, h, depth) / 4);
  return indexedGeometry(new RoundedBoxGeometry(w, h, depth, segments, radius));
}

/** A disc revolved around the view axis; `profile` gives [radius, z] pairs from back to front. */
export function revolve(profile: readonly [number, number][], radial: number) {
  const points = profile.map(([r, z]) => new Vector2(Math.max(0, r), z));
  return new LatheGeometry(points, radial).rotateX(Math.PI / 2);
}

export function chamferedDisc(radius: number, depth: number, radial: number, chamfer = 2.5) {
  const c = Math.min(chamfer, radius / 4, depth / 4);
  const d = depth / 2;
  return revolve(
    [
      [0, -d],
      [radius - c, -d],
      [radius, -d + c],
      [radius, d - c],
      [radius - c, d],
      [0, d],
    ],
    radial,
  );
}

/** Round fastener heads on the front face, at the given local x/y points. */
export function bolts(points: readonly [number, number][], front: number, radius = 2.6) {
  return points.map(([x, y]) =>
    new CylinderGeometry(radius, radius, 1.6, 8).rotateX(Math.PI / 2).translate(x, y, front + 0.8),
  );
}

/** A stadium (rounded-end) slab extruded to the given depth, centred on the origin. */
export function stadium(w: number, h: number, depth: number, curve: number) {
  const r = Math.min(h / 2, w / 2);
  const shape = new Shape();
  shape.moveTo(-w / 2 + r, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2);
  shape.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-w / 2 + r, h / 2);
  shape.absarc(-w / 2 + r, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
  const bevel = Math.min(1.5, r / 4);
  const body = new ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    curveSegments: curve,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
  });
  return body.translate(0, 0, -depth / 2 + bevel).scale((w - bevel * 2) / w, (h - bevel * 2) / h, 1);
}

export const box = (w: number, h: number, depth: number) => new BoxGeometry(w, h, depth);
