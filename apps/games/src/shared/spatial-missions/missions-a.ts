import { spatial } from './builder.ts';
import { FLOOR_Y, floorAround, rampUnder, slab } from './geometry.ts';
import { SPATIAL_TEXT_01 } from './text-01.ts';
import { SPATIAL_TEXT_02 } from './text-02.ts';
import { SPATIAL_TEXT_03 } from './text-03.ts';

const SLOPE = Math.PI / 12;

export const SPATIAL_A = [
  spatial(
    {
      difficulty: 'Foundation',
      concepts: ['yaw', 'depth'],
      estimateMinutes: 3,
      twist: 'The cup is in line with the drop only when the ramp turns in depth.',
      alternatives: ['a ramp turned 45° with a flatter roll'],
      forbidden: ['a part inside the cup'],
    },
    SPATIAL_TEXT_01,
    { drop: [250, 300, -150], cup: [503, -4], arrival: -0.52, ramps: [[280.9, 460.6, -132.1, -30, 15]] },
  ),
  spatial(
    {
      difficulty: 'Apprentice',
      concepts: ['yaw', 'stacked ramps'],
      estimateMinutes: 5,
      twist: 'The ball changes heading twice on the way down, like a spiral stair.',
      alternatives: ['a steeper second ramp placed lower'],
      forbidden: ['moving the fixed ramp'],
    },
    SPATIAL_TEXT_02,
    {
      drop: [200, 120, 0],
      cup: [550, 147],
      arrival: -1.03,
      fixed: [rampUnder('challenge-ramp', 200, 200, 0, 0, SLOPE)],
      // Without the second ramp the ball lands short, in the gap.
      floor: [...floorAround(550, 147, 0, 960, 95, 400), slab('floor-far', 480, FLOOR_Y + 10, -182.5, 960, 20, 435)],
      ramps: [
        [376, 330.6, 35.7, -90, 15],
        [445.3, 440.6, 41, 180, 15],
      ],
    },
  ),
  spatial(
    {
      difficulty: 'Apprentice',
      concepts: ['yaw', 'top view'],
      estimateMinutes: 4,
      twist: 'Both lanes look the same from the front; only the top view shows the cup.',
      alternatives: ['a ramp turned 45° caught a little lower'],
      forbidden: ['a ramp turned toward the near lane'],
    },
    SPATIAL_TEXT_03,
    {
      drop: [160, 120, 0],
      cup: [668, -170],
      arrival: 0.85,
      fixed: [rampUnder('challenge-ramp', 160, 200, 0, 0, SLOPE)],
      terrain: [slab('divider', 690, 585, 0, 540, 70, 20)],
      ramps: [[374.9, 340.6, -17.9, 30, 15]],
    },
  ),
];
