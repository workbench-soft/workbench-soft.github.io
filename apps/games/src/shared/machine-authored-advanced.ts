import { mission, part, source, deliver } from './machine-puzzle-builder.ts';

export const ADVANCED = [
  mission(
    'Feather landing',
    'Catch the falling ball without a hard landing. It must touch the impact cushion and settle inside the target.',
    'Put the cushion immediately beneath B. Unlike a trampoline, it absorbs energy.',
    [source(480, 100)],
    [{ ...deliver('challenge-ball', 480, 316, 'cushion'), maxSpeed: 35 }],
    { cushion: 1 },
    [part('solution-cushion', 'cushion', 480, 350)],
  ),
  mission(
    'The relay',
    'Redirect the ball with the hamster wheel, then catch it on the platform. The two contacts must happen in that order.',
    'The wheel goes below and to the left of A. Catch the departing ball farther to the right.',
    [source(520, 110)],
    [{ ...deliver('challenge-ball', 604, 400, 'beam'), via: ['hamster', 'beam'] }],
    { hamster: 1, beam: 1 },
    [part('solution-wheel', 'hamster', 480, 300), part('solution-platform', 'beam', 630, 430)],
  ),
  mission(
    'The last domino',
    'Use a single ramp to make the brass ball knock over the standing domino.',
    'Send the ball toward the top half of the domino instead of dropping it straight down.',
    [source(380, 100), part('challenge-domino', 'domino', 550, 270), part('challenge-base', 'beam', 550, 310)],
    [{ kind: 'topple', id: 'challenge-domino', x: 490, y: 330, via: 'ball' }],
    { ramp: 1 },
    [part('solution-ramp', 'ramp', 430, 220, 0.5)],
  ),
  mission(
    'Opposite intentions',
    'One ball must bounce upward; the other must come gently to rest. Complete both jobs in the same run, in either order.',
    'One surface returns energy, the other absorbs it. Swap them and neither job will work.',
    [source(260, 100), source(700, 100, 'challenge-ball-b')],
    [
      deliver('challenge-ball', 260, 175, 'trampoline', 'up'),
      { ...deliver('challenge-ball-b', 700, 316, 'cushion'), maxSpeed: 35 },
    ],
    { trampoline: 1, cushion: 1 },
    [part('solution-bounce', 'trampoline', 260, 350), part('solution-catch', 'cushion', 700, 350)],
  ),
];
ADVANCED[3].level.completion = 'accumulate';
