import { deliver, mission, part, source } from './machine-puzzle-builder.ts';

export const LINEAR_MISSIONS = [
  mission(
    'Straight line delivery',
    'Push the brass ball across a stationary track using a linear pusher.',
    'Place the pusher at (300, 300) facing right, behind the ball.',
    [source(350, 300), part('challenge-track', 'longBeam', 400, 333)],
    [deliver('challenge-ball', 445, 300, 'linearPusher')],
    { linearPusher: 1 },
    [part('solution-pusher', 'linearPusher', 300, 300)],
  ),
  mission(
    'Lift against gravity',
    'Raise the brass ball using the heavy lifting carriage.',
    'Place the carriage below the ball at (480, 300) and rotate it 90 degrees counterclockwise.',
    [source(480, 260)],
    [deliver('challenge-ball', 480, 160, 'liftingCarriage', 'up')],
    { liftingCarriage: 1 },
    [part('solution-lift', 'liftingCarriage', 480, 300, -Math.PI / 2)],
  ),
];
