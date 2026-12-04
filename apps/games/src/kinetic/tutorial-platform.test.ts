import { expect, it } from 'vitest';
import { nextTutorial, observeTutorial } from './tutorial-model.ts';
import { ball, platform, starterParts, tutorialAt, tutorialObservation } from './tutorial-test-fixtures.ts';

it('does not count placement previews or an unrelated kind as a placed platform', () => {
  const record = tutorialAt(1);
  expect(observeTutorial(record, tutorialObservation({ placement: 'beam' }))).toBe(record);
  const wrong = tutorialObservation({ design: { parts: [ball], links: [] } });
  expect(observeTutorial(record, wrong)).toBe(record);
  const placed = observeTutorial(record, { ...wrong, design: { parts: [platform], links: [] } });
  expect(placed.achieved).toBe(true);
  expect(placed.platform).toEqual({ id: platform.id, x: 320, y: 260, a: 0 });
});

it('measures movement and rotation against their own captured committed baseline', () => {
  const initial = tutorialObservation({ design: { parts: [platform, ball], links: [] } });
  const record = nextTutorial(tutorialAt(2, { achieved: true }), initial);
  expect(observeTutorial(record, initial)).toBe(record);
  const rotated = { ...platform, a: 0.3 };
  const onlyAngle = { ...initial, design: { parts: [rotated, ball], links: [] } };
  expect(observeTutorial(record, onlyAngle)).toBe(record);
  const moved = { ...platform, x: 330, a: 0.3 };
  const position = { ...initial, design: { parts: [moved, ball], links: [] } };
  const achieved = observeTutorial(record, position);
  expect(achieved.achieved).toBe(true);
  const rotate = nextTutorial(achieved, position);
  expect(rotate.platform?.a).toBe(0.3);
  expect(observeTutorial(rotate, position)).toBe(rotate);
  const turned = { ...initial, design: { parts: [{ ...moved, a: -0.2 }, ball], links: [] } };
  expect(observeTutorial(rotate, turned).achieved).toBe(true);
});

it('can recover a missing or skipped platform without crediting a replacement pose as movement', () => {
  const record = tutorialAt(3, { platform: { id: platform.id, x: 320, y: 260, a: 0 } });
  expect(observeTutorial(record, tutorialObservation())).toBe(record);
  const replacement = { ...platform, id: 'replacement', x: 500 };
  const snapshot = tutorialObservation({ design: { parts: [...starterParts, replacement], links: [] } });
  const recovered = observeTutorial(record, snapshot);
  expect(recovered.achieved).toBe(false);
  expect(recovered.platform?.id).toBe('replacement');
  expect(observeTutorial(recovered, snapshot)).toBe(recovered);
  snapshot.design = { parts: [{ ...replacement, y: 300 }], links: [] };
  expect(observeTutorial(recovered, snapshot).achieved).toBe(true);
  expect(observeTutorial(tutorialAt(4), snapshot).achieved).toBe(false);
});

it('does not use another platform while the learned one still exists', () => {
  const record = tutorialAt(3, { platform: { id: platform.id, x: 320, y: 260, a: 0 } });
  const parts = [{ ...platform, id: 'other', x: 800 }, platform];
  expect(observeTutorial(record, tutorialObservation({ design: { parts, links: [] } }))).toBe(record);
});
