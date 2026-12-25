import type { Kind } from './machine.ts';
import type { Socket, TerrainPiece, Zone } from './machine-terrain-types.ts';
import type { V3Shape } from './machine-v3-shape.ts';
import { box } from './walled/geometry.ts';

export const START_X = 150;
const WALL_X = 330;
const DOORWAY = 76;
const TILT = 0.45;
const LEFT_EDGE = 60;
/** Room each bridge part needs: a little less than its own length, so it lies in the pit. */
const PITS = { beam: 130, shortBeam: 70 } as const;

/** Where a part of the tray belongs. The ramp comes first; its spot is in the hint. */
export type V3Spot = { kind: Kind; x: number; y: number; a: number };
type Board = { terrain: TerrainPiece[]; sockets: Socket[]; zones: Zone[]; spots: V3Spot[]; sinkX: number };

/** Ball, ramp, wall with a doorway, then pits with a niche for a bridge, and the cup. Drawn left to right. */
export function v3Board({ variant, floor, gap }: V3Shape): Board {
  const ramp: V3Spot = { kind: 'ramp', x: START_X + 30, y: floor - 80, a: TILT };
  const terrain = [
    box('left', LEFT_EDGE - 10, floor - 190, 20, 420),
    box('wall', WALL_X, (floor - DOORWAY) / 2, 16, floor - DOORWAY),
  ];
  const sockets: Socket[] = [];
  const spots = [ramp];
  const slab = (id: string, from: number, to: number) =>
    terrain.push(box(id, (from + to) / 2, floor + 10, to - from, 20));
  if (variant === 'choice') {
    const accepts: Kind[] = ['ramp'];
    sockets.push({ id: 'niche-low', x: ramp.x, y: ramp.y, a: TILT, accepts });
    sockets.push({ id: 'niche-high', x: START_X - 10, y: floor - 190, a: -TILT, accepts });
  }
  let from = LEFT_EDGE;
  let pit = WALL_X + gap;
  for (const kind of variant === 'pair' ? (['beam', 'shortBeam'] as const) : (['beam'] as const)) {
    const x = pit + PITS[kind] / 2;
    slab('floor-' + kind, from, pit);
    sockets.push({ id: 'pit-' + kind, x, y: floor + 8, a: 0, accepts: [kind] });
    spots.push({ kind, x, y: floor + 8, a: 0 });
    from = pit + PITS[kind];
    pit = from + 70;
  }
  const sinkX = from + 38 + gap;
  slab('floor-end', from, sinkX - 38);
  terrain.push(box('backstop', sinkX + 49, floor - 40, 22, 160, 'wood'));
  const right = sinkX + 60;
  const size = { w: right - WALL_X, h: floor - 20 };
  const zones: Zone[] = [{ id: 'behind', kind: 'noBuild', x: (WALL_X + right) / 2, y: floor / 2 - 10, size }];
  return { terrain, sockets, zones, spots, sinkX };
}
