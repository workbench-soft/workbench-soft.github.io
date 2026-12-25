import type { Body } from './machine.ts';
import { BREAK_IMPULSE } from './machine-blast-materials.ts';
import { breakPart, isBroken } from './machine-fire-state.ts';
import { blocksNear, standingWall } from './machine-terrain-blocks.ts';
import type { TerrainPiece } from './machine-terrain-types.ts';
import type { V3 } from './machine-tunnel-frame.ts';

type Walls = { pieces: readonly TerrainPiece[]; rebuild: (piece: TerrainPiece, left: TerrainPiece[]) => void };
const walls = new WeakMap<Body[], Walls>();

/** A physics world names its walls and how it replaces one after a blast. */
export function watchWalls(items: Body[], pieces: readonly TerrainPiece[], rebuild: Walls['rebuild']) {
  walls.set(items, { pieces, rebuild });
}

/**
 * A blast opens a hole in brick walls and takes down wooden ones. Broken
 * blocks carry the same mark as broken parts, so frames, replay and views
 * learn about them the same way.
 */
export function blastWalls(items: Body[], at: V3, radius: number, impulse: number) {
  const { pieces, rebuild } = walls.get(items) ?? { pieces: [], rebuild: () => {} };
  for (const piece of pieces) {
    const need = BREAK_IMPULSE[piece.material as keyof typeof BREAK_IMPULSE];
    const hit = blocksNear(piece, at, radius * (1 - need / impulse)).filter(({ id }) => !isBroken(items, id));
    if (!hit.length) continue;
    for (const { id } of hit) breakPart(items, id);
    rebuild(
      piece,
      standingWall(piece, (id) => isBroken(items, id)),
    );
  }
}
