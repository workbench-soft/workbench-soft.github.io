import { structure, type PartSpec } from './machine-materials.ts';

export const CABLE_VARIANTS = {
  ratioLift: {
    ...structure('Two-strand lifting block', 124, 25, '#d4b57f'),
    hoistRatio: 2,
    detail: 'The right load travels half as far as the left. Connect one cargo part to each port.',
  },
  tripleLift: {
    ...structure('Three-strand lifting block', 124, 30, '#cdb09b'),
    hoistRatio: 3,
    detail: 'The right load travels one third as far as the left. Use a longer counterweight drop for the same lift.',
  },
  shortSlackAnchor: {
    ...structure('Slack rope anchor', 28, 28, '#c6b886', 0.4, 0.15, true),
    ropeSlack: 42,
    detail:
      'Adds 42 px of slack to the new rope, within the maximum length. The load moves freely until the rope is taut.',
  },
  longSlackAnchor: {
    ...structure('Deep slack rope anchor', 38, 38, '#b79e80', 0.4, 0.15, true),
    ropeSlack: 94,
    detail: 'Adds 94 px of slack to the new rope, within the maximum length. Allow more room before the load swings.',
  },
  launchSpring: {
    ...structure('Preloaded compression spring', 36, 36, '#c4a8cb', 0.45, 0.18, true),
    spring: { frequency: 3.6, damping: 0.32 },
    springPreload: 64,
    detail: 'The spring starts compressed and pushes connected cargo away until it moves toward the resting length.',
  },
  retractSpring: {
    ...structure('Preloaded tension spring', 34, 34, '#91bac5', 0.45, 0.18, true),
    spring: { frequency: 3.2, damping: 0.55 },
    springPreload: -64,
    detail: 'The spring starts under tension and pulls the connected load inward toward the resting length.',
  },
} as const satisfies Record<string, PartSpec>;
