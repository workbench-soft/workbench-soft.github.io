import type { Part, Link } from '../shared/machine.ts';
import { newTutorial } from './tutorial-model.ts';
import type { TutorialObservation, TutorialRecord } from './tutorial-types.ts';

export const tutorialRoom = 'p-aaaaaaaaaaaaaaaaaaaaaaaa';
export const platform: Part = { id: 'learner-platform', kind: 'beam', x: 320, y: 260, a: 0 };
export const ball: Part = { id: 'learner-ball', kind: 'ball', x: 320, y: 150, a: 0 };
export const wire: Link = {
  id: 'learner-wire',
  from: 'tutorial-switch',
  to: 'tutorial-motor',
  length: 160,
  type: 'wire',
};
export const starterParts: Part[] = [
  { id: 'tutorial-switch', kind: 'manualSwitch', x: 600, y: 200, a: 0, switchOn: false },
  { id: 'tutorial-motor', kind: 'switchedWheel', x: 760, y: 200, a: 0 },
];

export const tutorialObservation = (overrides: Partial<TutorialObservation> = {}): TutorialObservation => ({
  room: tutorialRoom,
  connected: true,
  committed: true,
  level: -1,
  phase: 'edit',
  design: { parts: structuredClone(starterParts), links: [] },
  placement: null,
  signals: new Set(),
  ...overrides,
});

export const tutorialAt = (index: number, overrides: Partial<TutorialRecord> = {}): TutorialRecord => ({
  ...newTutorial(tutorialRoom),
  index,
  outcomes: Array.from({ length: index }, () => 'done'),
  ...overrides,
});
