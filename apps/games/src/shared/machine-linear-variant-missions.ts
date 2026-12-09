import { deliver, mission, part, source } from './machine-puzzle-builder.ts';

const liftBall = () => source(480, 275);
const camPart = (id: string) => part(id, 'camDrive', 480, 365);
const follower = (id: string) => part(id, 'camFollower', 480, 323, -Math.PI / 2);

export const LINEAR_VARIANT_MISSIONS = [
  mission(
    'Cycling pusher workshop',
    'Push the ball across the track before the pusher returns.',
    'Put the cycling pusher to the left of the ball.',
    [source(350, 300), part('challenge-track', 'longBeam', 400, 333)],
    [deliver('challenge-ball', 423, 300, 'cyclingPusher')],
    { cyclingPusher: 1 },
    [part('solution-pusher', 'cyclingPusher', 300, 300)],
  ),
  mission(
    'Cycling lift workshop',
    'Lift the ball into the receiver on the upward travel.',
    'Place the lift below the ball, pointing upward.',
    [source(480, 260)],
    [deliver('challenge-ball', 480, 180, 'cyclingLift', 'up')],
    { cyclingLift: 1 },
    [part('solution-lift', 'cyclingLift', 480, 300, -Math.PI / 2)],
  ),
  mission(
    'Lobed cam workshop',
    'Raise the follower and the ball by turning the cam under the slider.',
    'Place the cam beneath the free-moving follower.',
    [liftBall(), follower('challenge-follower')],
    [deliver('challenge-ball', 480, 268, 'camFollower', 'up')],
    { camDrive: 1 },
    [camPart('solution-cam')],
  ),
  mission(
    'Cam follower workshop',
    'Use a guided follower to turn the motion of the cam into a lift.',
    'Place the follower between the cam and the ball, pointing up.',
    [liftBall(), camPart('challenge-cam')],
    [deliver('challenge-ball', 480, 268, 'camFollower', 'up')],
    { camFollower: 1 },
    [follower('solution-follower')],
  ),
  mission(
    'Compact conveyor workshop',
    'Catch the falling ball and carry it toward the receiver using the short belt.',
    'Place the conveyor under the ball with room for it to roll off the right edge.',
    [source(455, 115)],
    [deliver('challenge-ball', 511, 276, 'compactConveyor')],
    { compactConveyor: 1 },
    [part('solution-belt', 'compactConveyor', 480, 300)],
  ),
];
