import { ball, cup, floorAround, piece, pocket, slab } from '../spatial-missions/geometry.ts';
import { walled3d } from './builder.ts';
import { tilted } from './geometry.ts';
import { WALLED3D_NOTE_12, WALLED3D_TEXT_12 } from './text-12.ts';

/** The ball rolls off the middle of the scene, so a charge in the middle opens the wrong bricks. */
const LANE = -130;

export const WALLED3D_E = [
  walled3d(
    {
      difficulty: 'Apprentice',
      concepts: ['blast', 'brick wall', 'depth'],
      estimateMinutes: 4,
      twist: 'A blast opens only the bricks near it, so the nitro has to fall in the lane of the ball.',
      alternatives: ['a higher or lower drop in the same lane'],
      forbidden: ['a drop beside the lane'],
    },
    WALLED3D_TEXT_12,
    {
      parts: [ball(170, 490, LANE)],
      goals: [cup(700, LANE)],
      terrain: [
        ...floorAround(700, LANE),
        ...pocket(700, LANE, 0),
        tilted('bed', 300, 560, LANE, 360, 16, 90, 0.16),
        { ...slab('bricks', 520, 540, 0, 24, 160, 480), material: 'brick' },
      ],
      solution: [piece('solution-nitro', 'nitro', 490, 300, LANE)],
      note: WALLED3D_NOTE_12,
    },
  ),
];
