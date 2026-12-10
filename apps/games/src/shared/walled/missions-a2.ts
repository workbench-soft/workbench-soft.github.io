import { walled } from './builder.ts';
import { ball, box, piece, sink, sinkFloor } from './geometry.ts';
import { FINAL_HINTS_A as F } from './final-hints-a.ts';
import { TEXT_03 } from './text-03.ts';
import { TEXT_04 } from './text-04.ts';

const nudge = { position: 8, angle: 0.0873 };
const L = 441;
const R = 519;

export const WALLED_A2 = [
  walled(
    {
      difficulty: 'Apprentice',
      concepts: ['tunnel exit', 'whole tray'],
      estimateMinutes: 5,
      perturbation: nudge,
      twist: 'Both ramps must be on the board.',
      alternatives: ['two ramps in a zigzag'],
      forbidden: ['leaving a ramp in the tray'],
    },
    TEXT_03,
    F[2][0],
    {
      parts: [ball(80, 96)],
      goals: [sink(820, 560)],
      mustUseAll: true,
      terrain: sinkFloor(820, 560),
      tunnels: [
        {
          id: 'pipe',
          path: [
            { x: 40, y: 80 },
            { x: 280, y: 140 },
            { x: 280, y: 230 },
          ],
          inner: { w: 60, h: 64 },
          wall: 14,
        },
      ],
      solution: [piece('solution-ramp-a', 'ramp', 320, 330, 0.35), piece('solution-ramp-b', 'ramp', 520, 450, 0.3)],
    },
  ),
  walled(
    {
      difficulty: 'Apprentice',
      concepts: ['slot choice', 'shaft'],
      estimateMinutes: 4,
      perturbation: nudge,
      twist: 'One of the two slots leads to a dead end.',
      alternatives: ['a ramp dropped near the lower slot at any angle'],
      forbidden: ['a ramp outside the slots'],
    },
    TEXT_04,
    F[3][0],
    {
      parts: [ball(480, 60)],
      goals: [sink(760, 540)],
      buildOnlyInZones: true,
      sockets: [
        { id: 'slot-upper', x: 470, y: 210, a: -0.7, accepts: ['ramp'] },
        { id: 'slot-lower', x: 490, y: 340, a: 0.7, accepts: ['ramp'] },
      ],
      terrain: [
        box('shaft-l-a', L, 70, 14, 100),
        box('shaft-l-b', L, 390, 14, 260),
        box('shaft-r-a', R, 140, 14, 240),
        box('shaft-r-b', R, 465, 14, 130),
        box('shaft-floor', 480, 527, 92, 14),
        box('pit-floor', 360, 330, 120, 14),
        box('pit-wall', 300, 270, 14, 120),
        ...sinkFloor(760, 540, 530),
      ],
      solution: [piece('solution-ramp', 'ramp', 490, 340, 0.7)],
    },
  ),
];
