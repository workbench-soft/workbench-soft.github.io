import { structure, type PartSpec } from './machine-materials.ts';

// Pull-only pulley blocks. Each strand may go slack; the rope tightens once
// the combined strand length reaches its total, then lifts at the block ratio.
export const SLACK_HOISTS = {
  slackLiftingBlock: {
    ...structure('Slack lifting block', 124, 22, '#c9b48c'),
    hoistRatio: 1,
    hoistSlack: 48,
    detail:
      'A 1:1 block with 48 px of loose rope. The falling load drops freely until the rope tightens, then lifts the other load. The rope never pushes.',
  },
  slackRatioLift: {
    ...structure('Slack two-strand block', 124, 26, '#bfa98f'),
    hoistRatio: 2,
    hoistSlack: 72,
    detail:
      'A 2:1 block with 72 px of loose rope. The right load waits until the rope is taut, then travels half as far as the left. The rope never pushes.',
  },
} as const satisfies Record<string, PartSpec>;
