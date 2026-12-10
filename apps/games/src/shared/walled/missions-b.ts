import { walled } from './builder.ts';
import { ball, box, piece, sink } from './geometry.ts';
import { FINAL_HINTS_A as F } from './final-hints-a.ts';
import { TEXT_05 } from './text-05.ts';
import { TEXT_06 } from './text-06.ts';

const nudge = { position: 8, angle: 0.0873 };
// The niche socket pose the tunnel compiler gives this pipe.
export const KICKER_SEAT = { x: 582, y: 247, a: -0.35 };

export const WALLED_B = [
  walled(
    {
      difficulty: 'Engineer',
      concepts: ['tunnel niche', 'jump'],
      estimateMinutes: 5,
      perturbation: nudge,
      twist: 'The only build spot is inside the pipe floor.',
      alternatives: ['a ramp dropped anywhere near the niche, which seats it'],
      forbidden: ['a part outside the niche'],
    },
    TEXT_05,
    F[4][0],
    {
      parts: [ball(80, 106)],
      goals: [sink(820, 420)],
      tunnels: [
        {
          id: 'pipe',
          path: [
            { x: 40, y: 90 },
            { x: 360, y: 200 },
            { x: 560, y: 200 },
          ],
          inner: { w: 60, h: 64 },
          wall: 14,
          niches: [{ at: 560, side: 'right', depth: 30, width: 150, accepts: ['ramp'], a: -0.35 }],
        },
      ],
      terrain: [
        box('ledge', 740, 430, 100, 20),
        box('backstop', 878, 360, 22, 160, 'wood'),
        box('pit', 650, 600, 300, 20),
      ],
      solution: [piece('solution-ramp', 'ramp', KICKER_SEAT.x, KICKER_SEAT.y, KICKER_SEAT.a)],
    },
  ),
  walled(
    {
      difficulty: 'Engineer',
      concepts: ['matched slots', 'whole tray'],
      estimateMinutes: 6,
      perturbation: nudge,
      twist: 'Each slot takes only one kind of part.',
      alternatives: ['the platform placed before the ramp'],
      forbidden: ['a part outside the slots'],
    },
    TEXT_06,
    F[5][0],
    {
      parts: [ball(480, 60)],
      goals: [sink(820, 540)],
      buildOnlyInZones: true,
      mustUseAll: true,
      sockets: [
        { id: 'slot-shaft', x: 490, y: 340, a: 0.7, accepts: ['ramp'] },
        { id: 'slot-pit', x: 685, y: 548, a: 0, accepts: ['beam'] },
      ],
      terrain: [
        box('shaft-l', 441, 270, 14, 500),
        box('shaft-r-a', 519, 140, 14, 240),
        box('shaft-r-b', 519, 465, 14, 130),
        box('shaft-floor', 480, 527, 92, 14),
        box('floor-a', 575, 550, 90, 20),
        box('floor-b', 766, 550, 32, 20),
        box('backstop', 869, 480, 22, 160, 'wood'),
      ],
      solution: [piece('solution-ramp', 'ramp', 490, 340, 0.7), piece('solution-beam', 'beam', 685, 548, 0)],
    },
  ),
];
