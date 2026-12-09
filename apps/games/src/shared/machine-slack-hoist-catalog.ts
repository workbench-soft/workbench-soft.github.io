import { structure, type PartSpec } from './machine-materials.ts';
import { fill } from '../kinetic/i18n/define.ts';
import { slackHoistCopy } from '../kinetic/slack-hoist-copy.ts';

const en = slackHoistCopy('en');

// Pull-only pulley blocks. Each strand may go slack; the rope tightens once
// the combined strand length reaches its total, then lifts at the block ratio.
function block(kind: 'slackLiftingBlock' | 'slackRatioLift', h: number, color: string, ratio: number, slack: number) {
  return {
    ...structure(en[kind], 124, h, color),
    hoistRatio: ratio,
    hoistSlack: slack,
    detail: fill(en.detail, { ratio, slack }),
  } satisfies PartSpec;
}

export const SLACK_HOISTS = {
  slackLiftingBlock: block('slackLiftingBlock', 22, '#c9b48c', 1, 48),
  slackRatioLift: block('slackRatioLift', 26, '#bfa98f', 2, 72),
} as const satisfies Record<string, PartSpec>;
