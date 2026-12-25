import { copyPath, drawnMesh, type DrawnPath } from '../machine-drawn-path.ts';
import type { Part } from '../machine.ts';
import { ball, cup, floorAround, pocket, slab } from '../spatial-missions/geometry.ts';
import { walled3d } from './builder.ts';
import { WALLED3D_NOTE_09, WALLED3D_TEXT_09 } from './text-09.ts';

/** A chute drawn through these world points, as the editor puts it down. */
export function chuteThrough(id: string, points: DrawnPath): Part {
  const [ox, oy, oz] = points[0];
  const path = copyPath(points).map(([x, y, z]): DrawnPath[number] => [x - ox, y - oy, z - oz]);
  const [cx, cy, cz] = drawnMesh(path)!.centre;
  return { id, kind: 'drawnChute', x: ox + cx, y: oy + cy, z: oz + cz, a: 0, q: [0, 0, 0, 1], path };
}

export const WALLED3D_C = [
  walled3d(
    { difficulty: 'Apprentice', concepts: ['drawing in depth', 'bend', 'clearance'], estimateMinutes: 5,
      twist: 'The straight line to the cup runs through the block, so one chute has to turn and duck.',
      alternatives: ['the chute nudged 4 px along any axis'], forbidden: ['a straight chute through the block'] }, // prettier-ignore
    WALLED3D_TEXT_09,
    {
      parts: [ball(140, 120, 0)],
      goals: [cup(494, -478)],
      terrain: [
        ...floorAround(494, -478, 0, 960, -700),
        ...pocket(494, -478, Math.PI / 2),
        slab('block', 290, 330, -385, 220, 580, 630),
        slab('arch', 510, 145, -150, 220, 210, 24),
      ],
      solution: [
        chuteThrough('solution-chute', [
          [85, 210, 0],
          [490, 285, -10],
          [485, 380, -250],
        ]),
      ],
      note: WALLED3D_NOTE_09,
    },
  ),
];
