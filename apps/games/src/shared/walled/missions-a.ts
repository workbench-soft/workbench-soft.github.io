import { walled } from './builder.ts';
import { BENT_PIPE, MIRRORED_PIPE, ball, piece, sink, sinkFloor, sinkFloorLeft } from './geometry.ts';
import { FINAL_HINTS_A as F } from './final-hints-a.ts';
import { TEXT_01 } from './text-01.ts';
import { TEXT_02 } from './text-02.ts';

const nudge = { position: 8, angle: 0.0873 };

export const WALLED_A = [
  walled(
    {
      difficulty: 'Foundation',
      concepts: ['tunnel exit', 'sink'],
      estimateMinutes: 3,
      perturbation: nudge,
      twist: 'The pipe hides the first half of the fall.',
      alternatives: ['a longer drop onto a flatter ramp'],
      forbidden: ['a part inside the pipe'],
    },
    TEXT_01,
    F[0][0],
    {
      parts: [ball(80, 106)],
      goals: [sink(640, 540)],
      tunnels: [BENT_PIPE],
      terrain: sinkFloor(640, 540),
      solution: [piece('solution-ramp', 'ramp', 420, 430, 0.35)],
    },
  ),
  walled(
    {
      difficulty: 'Foundation',
      concepts: ['tunnel exit', 'closed area'],
      estimateMinutes: 4,
      perturbation: nudge,
      twist: 'The usual spot under the pipe is hatched.',
      alternatives: ['a ramp lower and further left'],
      forbidden: ['a part in the hatched strip'],
    },
    TEXT_02,
    F[1][0],
    {
      parts: [ball(880, 106)],
      goals: [sink(320, 540)],
      tunnels: [MIRRORED_PIPE],
      terrain: sinkFloorLeft(320, 540),
      zones: [{ id: 'hatch', kind: 'noBuild', x: 560, y: 350, size: { w: 260, h: 40 } }],
      solution: [piece('solution-ramp', 'ramp', 540, 430, -0.35)],
    },
  ),
];
