import type { TerrainPiece } from './machine-terrain-types.ts';

// The shift of an open door in world pixels, for renderers.
export function doorShift(piece: TerrainPiece, open: number) {
  const a = piece.a ?? 0;
  const travel = piece.size.h * open;
  return { dx: Math.sin(a) * travel, dy: -Math.cos(a) * travel };
}
