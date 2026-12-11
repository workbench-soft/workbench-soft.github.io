import { PARTS, type Part } from './machine.ts';
import { collisionProxy } from './machine-body-contract.ts';
import type { Pose, Size, TerrainPiece } from './machine-terrain-types.ts';

// Planar outlines in world pixels. Each polygon is convex, listed in order.
export type Vec = readonly [number, number];
export type Polygon = readonly Vec[];

const ARC_SLICES = 6;

function place(pose: Pose, local: readonly Vec[]): Polygon {
  const a = pose.a ?? 0;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return local.map(([x, y]) => [pose.x + x * c - y * s, pose.y + x * s + y * c] as const);
}

export function rectPolygon(pose: Pose, size: Pick<Size, 'w' | 'h'>): Polygon {
  const w = size.w / 2;
  const h = size.h / 2;
  return place(pose, [
    [-w, -h],
    [w, -h],
    [w, h],
    [-w, h],
  ]);
}

function arcPolygons(piece: TerrainPiece): Polygon[] {
  const outer = piece.size.w;
  const inner = Math.max(0, outer - piece.size.h);
  const start = piece.a ?? 0;
  const slice = Math.PI / 2 / ARC_SLICES;
  const at = (r: number, t: number): Vec => [piece.x + r * Math.cos(t), piece.y + r * Math.sin(t)];
  return Array.from({ length: ARC_SLICES }, (_, i) => {
    const [t0, t1] = [start + i * slice, start + (i + 1) * slice];
    return [at(outer, t0), at(outer, t1), at(inner, t1), at(inner, t0)];
  });
}

export function terrainPolygons(piece: TerrainPiece): Polygon[] {
  const { w, h } = piece.size;
  if (piece.shape === 'arc') return arcPolygons(piece);
  if (piece.shape === 'polygon') return [place(piece, piece.points ?? [])];
  if (piece.shape === 'ramp')
    return [
      place(piece, [
        [-w / 2, h / 2],
        [w / 2, h / 2],
        [w / 2, -h / 2],
      ]),
    ];
  return [rectPolygon(piece, piece.size)];
}

export function circlePolygon(x: number, y: number, radius: number, sides = 12): Polygon {
  return Array.from({ length: sides }, (_, i) => {
    const t = (i / sides) * Math.PI * 2;
    return [x + radius * Math.cos(t), y + radius * Math.sin(t)] as const;
  });
}

// The footprint the placement checks compare with walls and zones.
export function partPolygons(part: Pick<Part, 'kind' | 'x' | 'y' | 'a'>): Polygon[] {
  const proxy = collisionProxy(PARTS[part.kind]);
  if (proxy.shape === 'circle') return [circlePolygon(part.x, part.y, proxy.radius)];
  if (proxy.shape === 'box') return [rectPolygon(part, { w: proxy.width, h: proxy.height })];
  return proxy.boxes.map((box) => {
    const c = Math.cos(part.a);
    const s = Math.sin(part.a);
    const centre = { x: part.x + box.x * c - box.y * s, y: part.y + box.x * s + box.y * c, a: part.a + box.angle };
    return rectPolygon(centre, { w: box.w, h: box.h });
  });
}

export { polygonsOverlap, pointInPolygon } from './machine-terrain-overlap.ts';
