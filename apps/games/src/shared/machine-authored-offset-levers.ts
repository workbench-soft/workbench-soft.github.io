import { deliver, mission, part, source } from './machine-puzzle-builder.ts';

export const OFFSET_LEVER_MISSIONS = [
  mission(
    'Catch at the hinge',
    'Intercept the falling ball near the fixed axle of an offset lever, not its moving free end.',
    'Put the lever centre 60 pixels to the right of the ball, with the axle directly below it.',
    [source(480, 200)],
    [deliver('challenge-ball', 480, 220, 'offsetLever')],
    { offsetLever: 1 },
    [part('solution-lever', 'offsetLever', 540, 250)],
  ),
  mission(
    'Opposite hinges',
    'Intercept both balls using mirrored offset levers. Their long arms fall in opposite directions.',
    'Align each axle with its falling ball. The centres are 60 pixels to the right and left of the targets.',
    [source(300, 200), source(660, 200, 'challenge-ball-b')],
    [deliver('challenge-ball', 300, 220, 'offsetLever'), deliver('challenge-ball-b', 660, 220, 'reverseOffsetLever')],
    { offsetLever: 1, reverseOffsetLever: 1 },
    [part('solution-left', 'offsetLever', 360, 250), part('solution-right', 'reverseOffsetLever', 600, 250)],
  ),
];
