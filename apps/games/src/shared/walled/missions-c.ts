import { walled } from './builder.ts';
import { BENT_PIPE, ball, piece, sink, sinkFloor } from './geometry.ts';
import { FINAL_HINTS_B as G } from './final-hints-b.ts';
import { TEXT_09 } from './text-09.ts';
import { TEXT_10 } from './text-10.ts';
import { TEXT_11 } from './text-11.ts';
import { TEXT_12 } from './text-12.ts';

const nudge = { position: 8, angle: 0.0873 };

export const WALLED_C = [
  walled(
    {
      difficulty: 'Apprentice',
      concepts: ['locked chain', 'gap'],
      estimateMinutes: 4,
      perturbation: nudge,
      twist: 'The fixed ramp starts the route but stops short.',
      alternatives: ['a slightly steeper ramp a little further right'],
      forbidden: ['moving the fixed ramp'],
    },
    TEXT_09,
    G[2][0],
    {
      parts: [ball(300, 250), piece('challenge-ramp', 'ramp', 320, 330, 0.35)],
      goals: [sink(820, 560)],
      terrain: sinkFloor(820, 560, 600),
      solution: [piece('solution-ramp', 'ramp', 520, 450, 0.3)],
    },
  ),
  walled(
    {
      difficulty: 'Foundation',
      concepts: ['adjust only', 'tunnel exit'],
      estimateMinutes: 3,
      perturbation: nudge,
      twist: 'The player adds no parts, only turns one.',
      alternatives: ['any angle from about 15 to 25 degrees'],
      forbidden: ['turning past the marked range'],
    },
    TEXT_10,
    G[3][0],
    {
      parts: [ball(80, 106), piece('challenge-tilter', 'ramp', 420, 430, -0.35)],
      goals: [sink(640, 540)],
      tunnels: [BENT_PIPE],
      terrain: sinkFloor(640, 540),
      adjustable: [{ partId: 'challenge-tilter', dof: 'rotate', min: 0, max: 0.8 }],
      solution: [piece('challenge-tilter', 'ramp', 420, 430, 0.35)],
    },
  ),
  walled(
    {
      difficulty: 'Engineer',
      concepts: ['hazard', 'tunnel exit'],
      estimateMinutes: 5,
      perturbation: nudge,
      twist: 'A short landing touches the spikes and ends the run.',
      alternatives: ['a steeper ramp set a little higher'],
      forbidden: ['touching the spike strip'],
    },
    TEXT_11,
    G[4][0],
    {
      parts: [ball(80, 106)],
      goals: [sink(640, 540)],
      tunnels: [BENT_PIPE],
      terrain: sinkFloor(640, 540),
      zones: [{ id: 'spikes', kind: 'hazard', x: 500, y: 532, size: { w: 120, h: 16 } }],
      solution: [piece('solution-ramp', 'ramp', 430, 440, 0.3)],
    },
  ),
  walled(
    {
      difficulty: 'Engineer',
      concepts: ['ordered gates', 'tunnel exit'],
      estimateMinutes: 5,
      perturbation: nudge,
      twist: 'A low roll reaches the sink but misses gate 1.',
      alternatives: ['a steeper ramp a little higher'],
      forbidden: ['passing gate 2 first'],
    },
    TEXT_12,
    G[5][0],
    {
      parts: [ball(80, 106)],
      goals: [sink(640, 540)],
      tunnels: [BENT_PIPE],
      terrain: sinkFloor(640, 540),
      zones: [
        { id: 'gate-1', kind: 'gate', order: 1, x: 530, y: 410, size: { w: 60, h: 60 } },
        { id: 'gate-2', kind: 'gate', order: 2, x: 640, y: 500, size: { w: 60, h: 50 } },
      ],
      solution: [piece('solution-ramp', 'ramp', 420, 430, 0.35)],
    },
  ),
];
