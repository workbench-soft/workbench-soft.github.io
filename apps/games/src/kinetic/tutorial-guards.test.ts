import { expect, it } from 'vitest';
import { nextTutorial, observeTutorial } from './tutorial-model.ts';
import {
  platform,
  starterParts,
  tutorialAt,
  tutorialObservation,
  tutorialRoom,
  wire,
} from './tutorial-test-fixtures.ts';

it.each([{ connected: false }, { committed: false }, { room: 'p-bbbbbbbbbbbbbbbbbbbbbbbb' }, { level: 0 }])(
  'never credits unready, foreign, or non-sandbox observations: %j',
  (overrides) => {
    const record = tutorialAt(0);
    const observation = tutorialObservation({ placement: 'beam', ...overrides });
    expect(observeTutorial(record, observation)).toBe(record);
    expect(nextTutorial(record, observation)).toBe(record);
  },
);

it('stops observation and Next while dismissed, without losing the saved lesson', () => {
  const record = tutorialAt(0, { active: false });
  const observation = tutorialObservation({ placement: 'beam' });
  expect(observeTutorial(record, observation)).toBe(record);
  expect(nextTutorial(record, observation, true)).toBe(record);
  expect(observeTutorial({ ...record, active: true }, observation).achieved).toBe(true);
});

it('rejects stale placement and transform state during a simulation', () => {
  for (const index of [0, 1, 2, 3, 4, 8]) {
    const record = tutorialAt(index, { platform: { id: platform.id, x: 0, y: 0, a: 0 } });
    const observation = tutorialObservation({
      placement: 'beam',
      phase: 'running',
      design: {
        parts: [...starterParts, { ...platform, a: 1 }, { ...platform, id: 'ball', kind: 'ball' }],
        links: [wire],
      },
    });
    expect(observeTutorial(record, observation)).toBe(record);
  }
});

it('requires the real expected phase, not timeout or victory', () => {
  for (const index of [5, 6, 7]) {
    const record = tutorialAt(index, { resetArmed: true });
    for (const phase of ['timeout', 'victory'] as const)
      expect(observeTutorial(record, tutorialObservation({ phase })).achieved).toBe(false);
  }
});

it('requires the intended signal route and both powered nodes before debugging completes', () => {
  const record = tutorialAt(9);
  const observation = tutorialObservation({
    phase: 'running',
    design: { parts: starterParts, links: [wire] },
    signals: new Set(['tutorial-switch', 'tutorial-motor']),
  });
  expect(observeTutorial(record, observation).achieved).toBe(true);
  expect(observeTutorial(record, { ...observation, signals: new Set(['tutorial-motor']) })).toBe(record);
  expect(observeTutorial(record, { ...observation, phase: 'paused' })).toBe(record);
  expect(observeTutorial(record, { ...observation, design: { parts: starterParts, links: [] } })).toBe(record);
  for (const change of [{ from: wire.to, to: wire.from }, { type: 'belt' as const }]) {
    const design = { parts: starterParts, links: [{ ...wire, ...change }] };
    expect(observeTutorial(record, { ...observation, design })).toBe(record);
  }
  const parts = starterParts.map((part) => (part.id === wire.to ? { ...part, kind: 'wheel' as const } : part));
  expect(observeTutorial(record, { ...observation, design: { parts, links: [wire] } })).toBe(record);
});

it('accepts only a successful invitation event for this exact room and current lesson', () => {
  const record = tutorialAt(10);
  const observation = tutorialObservation();
  expect(observeTutorial(record, observation)).toBe(record);
  expect(observeTutorial(record, { ...observation, invitationRoom: 'p-bbbbbbbbbbbbbbbbbbbbbbbb' })).toBe(record);
  expect(observeTutorial(record, { ...observation, invitationRoom: tutorialRoom }).achieved).toBe(true);
  expect(nextTutorial(record, { ...observation, room: 'other' }, true)).toBe(record);
});
