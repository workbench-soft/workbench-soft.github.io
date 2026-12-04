import { physical, p, delivery, touch } from './machine-curated-physical-builder.ts';

export const PHYSICAL_10 = physical(
  {
    chapter: 3,
    difficulty: 'Engineer',
    concepts: ['bounded-actuator', 'track-exit', 'impact-braking'],
    estimateMinutes: 6,
    twist: 'A finite-stroke pusher launches a payload that must coast into a separately built brake.',
    hints: [
      'The pusher stops before the ball reaches its destination.',
      'Keep the actuator clear of the track, then catch and stop the ball beyond the track end.',
      'Place the linear pusher at (300, 275). Place the impact cushion at (560, 364). Place the wall at (615, 315). Run the machine.',
    ],
    alternatives: ['The catcher and stop may be contacted in either order.'],
    forbidden: ['A direct delivery without pusher, cushion and stop contact is rejected.'],
    perturbation: { position: 4, angle: 0.03 },
  },
  {
    title: 'Pusher with brake',
    description:
      'Push the ball off its track, touch the cushion and stop, and arrive below 45 pixels per second in the padded dock.',
    parts: [p('challenge-ball', 'ball', 350, 300), p('challenge-track', 'longBeam', 400, 333)],
    goals: [
      delivery('challenge-ball', 560, 330, ['role-pusher', 'role-catch'], {
        maxSpeed: 45,
        evidence: {
          schemaVersion: 1,
          alternatives: [
            [touch('challenge-ball', 'role-catch'), touch('challenge-ball', 'role-stop')],
            [touch('challenge-ball', 'role-stop'), touch('challenge-ball', 'role-catch')],
          ],
        },
      }),
    ],
    solution: [
      p('solution-pusher', 'linearPusher', 300, 275),
      p('solution-catch', 'cushion', 560, 364),
      p('solution-stop', 'wall', 615, 315),
    ],
  },
);
