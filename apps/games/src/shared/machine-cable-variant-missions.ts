import { CABLE_VARIANTS } from './machine-cable-variants.ts';
import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

function pulleyLesson(kind: 'ratioLift' | 'tripleLift', y: number): Authored {
  const puzzle = mission(
    CABLE_VARIANTS[kind].name + ' workshop',
    'Connect the falling iron weight and use the slower side of the block to lift the ball.',
    'Put the block over both loads. Connect the weight on the left and the ball on the right.',
    [part('challenge-weight', 'weight', 432, 275), source(528, 275)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 528, y, motion: 'up' }],
    { [kind]: 1 },
    [part('solution-hoist', kind, 480, 100)],
  );
  puzzle.level.ropes = 2;
  puzzle.solutionWires = [
    ['solution-hoist', 'challenge-weight'],
    ['solution-hoist', 'challenge-ball'],
  ];
  return puzzle;
}

function slackLesson(kind: 'shortSlackAnchor' | 'longSlackAnchor', y: number): Authored {
  const puzzle = mission(
    CABLE_VARIANTS[kind].name + ' workshop',
    'Allow the ball to fall before its rope tightens, then swing it into the receiver.',
    'Place the anchor left of the ball and connect it before running.',
    [source(650, 100)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 480, y }],
    { [kind]: 1 },
    [part('solution-anchor', kind, 480, 100)],
  );
  puzzle.level.ropes = 1;
  puzzle.solutionWires = [['solution-anchor', 'challenge-ball']];
  return puzzle;
}

function preloadedLesson(kind: 'launchSpring' | 'retractSpring', anchorY: number, goalY: number): Authored {
  const puzzle = mission(
    CABLE_VARIANTS[kind].name + ' workshop',
    'Connect the ball to the preloaded spring and move it upward into the receiver.',
    'Line up the spring with the ball before you make the connection.',
    [source(480, 280)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: goalY, motion: 'up' }],
    { [kind]: 1 },
    [part('solution-spring', kind, 480, anchorY)],
  );
  puzzle.level.springs = 1;
  puzzle.solutionWires = [['solution-spring', 'challenge-ball']];
  return puzzle;
}

export const CABLE_VARIANT_MISSIONS = [
  pulleyLesson('ratioLift', 215),
  pulleyLesson('tripleLift', 230),
  slackLesson('shortSlackAnchor', 312),
  slackLesson('longSlackAnchor', 364),
  preloadedLesson('launchSpring', 370, 230),
  preloadedLesson('retractSpring', 120, 230),
];
