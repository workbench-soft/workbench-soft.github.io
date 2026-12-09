import { SLACK_HOISTS } from './machine-slack-hoist-catalog.ts';
import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

// The ball rests on a ledge, so the rope stays slack while the weight falls.
// Only after the slack is taken up does the weight lift the ball.
function slackLesson(kind: keyof typeof SLACK_HOISTS, goalY: number): Authored {
  const puzzle = mission(
    SLACK_HOISTS[kind].name + ' workshop',
    'Let the iron weight drop through the loose rope until it tightens, then lift the ball off its ledge.',
    'Put the block above both loads. Connect the weight on the left and the ball on the right.',
    [part('challenge-weight', 'weight', 432, 275), part('challenge-ledge', 'shortBeam', 528, 305), source(528, 275)],
    [{ id: 'challenge-ball', kind: 'deliver', x: 528, y: goalY, motion: 'up' }],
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

export const SLACK_HOIST_MISSIONS = [slackLesson('slackLiftingBlock', 215), slackLesson('slackRatioLift', 240)];
