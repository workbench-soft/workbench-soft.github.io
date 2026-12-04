export const TUTORIAL_STEPS = [
  'inventory',
  'platform',
  'ball',
  'move',
  'rotate',
  'run',
  'pause',
  'reset',
  'connect',
  'debug',
  'invite',
] as const;

export type TutorialStep = (typeof TUTORIAL_STEPS)[number];
