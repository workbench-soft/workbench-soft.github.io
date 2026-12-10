import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import type { Goal } from './machine-level-types.ts';
import { propCopy } from '../kinetic/prop-copy.ts';

const en = propCopy('en');
const floor = (x: number, id = 'challenge-floor') => part(id, 'longBeam', x, 470);

// Training 1: the cannonball leaves the pipe level; an elbow turns it down through the ring into the basket.
const pipeLesson: Authored = mission(
  en.pipeLesson.title,
  en.pipeLesson.description,
  en.pipeLesson.hint,
  [
    part('challenge-ball', 'cannonball', 72, 160),
    part('challenge-slope', 'beam', 110, 230, 0.45),
    part('challenge-run', 'beam', 200, 274),
    part('challenge-pipe', 'pipeStraight', 350, 246),
    part('challenge-ring', 'hoopRing', 500, 360),
    part('challenge-basket', 'basket', 500, 433),
    part('challenge-decoy', 'goalBox', 720, 430),
    floor(500),
  ],
  [{ id: 'challenge-basket', kind: 'fill', via: 'cannonball', x: 500, y: 433 }],
  { pipeElbow: 1 },
  [part('solution-elbow', 'pipeElbow', 500, 246)],
);

// Training 2: the super ball drops through the upright tee; the scatter bumper throws it at the vase.
const vaseLesson: Authored = mission(
  en.vaseLesson.title,
  en.vaseLesson.description,
  en.vaseLesson.hint,
  [
    part('challenge-ball', 'superBall', 380, 60),
    part('challenge-tee', 'pipeTee', 380, 180, Math.PI / 2),
    part('challenge-shelf', 'shortBeam', 600, 300),
    part('challenge-vase', 'vase', 600, 265),
    floor(450),
  ],
  [{ id: 'challenge-vase', kind: 'break', x: 600, y: 265 }],
  { scatterBumper: 1 },
  [part('solution-bumper', 'scatterBumper', 360, 400)],
);

// Training 3: with no gravity the billiard ball waits; a rush pipe sends it down the bend into the aquarium.
const ballLesson: Authored = mission(
  en.ballLesson.title,
  en.ballLesson.description,
  en.ballLesson.hint,
  [
    part('challenge-ball', 'billiardBall', 200, 200),
    part('challenge-bend', 'pipeBend', 420, 200),
    part('challenge-tank', 'aquarium', 600, 400),
    floor(500),
  ],
  [{ id: 'challenge-tank', kind: 'break', x: 600, y: 400 }],
  { rushPipe: 1 },
  [part('solution-rush', 'rushPipe', 250, 200)],
);

// Combined: a switch drops the iron ball through the trapdoor; the cage breaks and frees the beach ball.
const bucket: Goal = { id: 'challenge-bucket', kind: 'fill', via: 'beachBall', x: 500, y: 421 };
const combined: Authored = {
  ...mission(
    en.combined.title,
    en.combined.description,
    en.combined.hint,
    [
      part('challenge-iron', 'ironBall', 480, 100),
      part('challenge-door', 'trapdoor', 480, 128),
      part('challenge-cage', 'birdCage', 500, 280),
      part('challenge-bird', 'beachBall', 500, 280),
      part('challenge-pellet', 'pellet', 520, 300),
      part('challenge-bucket', 'ropeBucket', 500, 421),
      floor(500),
    ],
    [bucket],
    { manualSwitch: 1 },
    [{ ...part('solution-switch', 'manualSwitch', 250, 120), switchOn: true }],
  ),
  solutionWires: [['solution-switch', 'challenge-door']],
};
combined.level.wires = 1;

export const PROP_MISSIONS = [pipeLesson, vaseLesson, ballLesson, combined];
