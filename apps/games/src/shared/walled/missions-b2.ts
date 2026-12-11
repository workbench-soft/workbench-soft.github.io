import { walled } from './builder.ts';
import { BENT_PIPE, ball, piece, sink, sinkFloor } from './geometry.ts';
import { FINAL_HINTS_B as G } from './final-hints-b.ts';
import { TEXT_07 } from './text-07.ts';
import { TEXT_08 } from './text-08.ts';

const nudge = { position: 8, angle: 0.0873 };

export const WALLED_B2 = [
  walled(
    {
      difficulty: 'Apprentice',
      concepts: ['closed areas', 'long fall'],
      estimateMinutes: 4,
      perturbation: nudge,
      twist: 'Two hatched areas block the obvious spots.',
      alternatives: ['a slightly steeper ramp just above the floor'],
      forbidden: ['a part in a hatched area'],
    },
    TEXT_07,
    G[0][0],
    {
      parts: [ball(80, 106)],
      goals: [sink(640, 540)],
      tunnels: [BENT_PIPE],
      terrain: sinkFloor(640, 540),
      zones: [
        { id: 'hatch-a', kind: 'noBuild', x: 430, y: 405, size: { w: 200, h: 70 } },
        { id: 'hatch-b', kind: 'noBuild', x: 600, y: 470, size: { w: 80, h: 60 } },
      ],
      solution: [piece('solution-ramp', 'ramp', 430, 490, 0.3)],
    },
  ),
  walled(
    {
      difficulty: 'Engineer',
      concepts: ['backstop', 'whole tray'],
      estimateMinutes: 6,
      perturbation: nudge,
      twist: 'The sink has no wall, so the player builds one.',
      alternatives: ['a platform leaning a little more toward the sink'],
      forbidden: ['leaving the platform in the tray'],
    },
    TEXT_08,
    G[1][0],
    {
      parts: [ball(80, 106)],
      goals: [sink(600, 540)],
      tunnels: [BENT_PIPE],
      mustUseAll: true,
      terrain: sinkFloor(600, 540, 0, false),
      solution: [piece('solution-ramp', 'ramp', 420, 430, 0.55), piece('solution-beam', 'beam', 662, 470, 1.4)],
    },
  ),
];
