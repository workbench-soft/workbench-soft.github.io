import { spatial } from './builder.ts';
import { FLOOR_Y, floorAround, slab } from './geometry.ts';
import { SPATIAL_TEXT_04 } from './text-04.ts';
import { SPATIAL_TEXT_05 } from './text-05.ts';
import { SPATIAL_TEXT_06 } from './text-06.ts';

export const SPATIAL_B = [
  spatial(
    {
      difficulty: 'Apprentice',
      concepts: ['depth', 'side view'],
      estimateMinutes: 5,
      twist: 'The first ramp points into the screen and looks short from the front.',
      alternatives: ['a longer drop onto a steeper second ramp'],
      forbidden: ['a part inside the cup'],
    },
    SPATIAL_TEXT_04,
    {
      drop: [300, 150, 250],
      cup: [406, -158],
      arrival: 1.11,
      ramps: [
        [300, 300.6, 214.3, 90, 15],
        [335.7, 440.6, 48, 0, 15],
      ],
    },
  ),
  spatial(
    {
      difficulty: 'Engineer',
      concepts: ['launch', 'depth gap'],
      estimateMinutes: 6,
      twist: 'A shallow ramp drops the ball into the gap; only a steep one clears it.',
      alternatives: ['a steeper ramp placed higher'],
      forbidden: ['a part bridging the gap'],
    },
    SPATIAL_TEXT_05,
    {
      drop: [400, 250, -300],
      cup: [400, 33],
      arrival: -1.57,
      floor: [...floorAround(400, 33, 0, 960, -90, 400), slab('back-ledge', 480, FLOOR_Y + 10, -290, 960, 20, 220)],
      ramps: [[400, 408.5, -276, -90, 30]],
    },
  ),
  spatial(
    {
      difficulty: 'Apprentice',
      concepts: ['depth', 'top view'],
      estimateMinutes: 4,
      twist: 'From the front the cup seems right under the drop; it is far behind it.',
      alternatives: ['one ramp and a longer roll on the floor'],
      forbidden: ['a part inside the cup'],
    },
    SPATIAL_TEXT_06,
    {
      drop: [480, 200, 250],
      cup: [480, -322],
      arrival: 1.57,
      // Without the second ramp the ball rolls into the gap.
      floor: [...floorAround(480, -322, 0, 960, -400, -180), slab('floor-near', 480, FLOOR_Y + 10, 155, 960, 20, 490)],
      ramps: [
        [480, 340.6, 214.3, 90, 15],
        [480, 490.6, 8.3, 90, 15],
      ],
    },
  ),
];
