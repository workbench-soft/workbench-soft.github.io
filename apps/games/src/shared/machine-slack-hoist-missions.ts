import { SLACK_HOISTS } from './machine-slack-hoist-catalog.ts';
import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';
import { fill } from '../kinetic/i18n/define.ts';
import { slackHoistCopy } from '../kinetic/slack-hoist-copy.ts';

const en = slackHoistCopy('en');

// The ball rests on a ledge, so the rope stays slack while the weight falls.
// Only after the slack is taken up does the weight lift the ball.
function slackLesson(kind: keyof typeof SLACK_HOISTS, goalY: number): Authored {
  const puzzle = mission(
    fill(en.title, { name: SLACK_HOISTS[kind].name }),
    en.description,
    en.hint,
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
