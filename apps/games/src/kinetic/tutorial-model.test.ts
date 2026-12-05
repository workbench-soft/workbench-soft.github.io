import { expect, it } from 'vitest';
import { newTutorial, nextTutorial, observeTutorial } from './tutorial-model.ts';
import {
  ball,
  platform,
  starterParts,
  tutorialAt,
  tutorialObservation,
  tutorialRoom,
  wire,
} from './tutorial-test-fixtures.ts';
import type { TutorialObservation } from './tutorial-types.ts';

it('learns all eleven tasks from committed editor observations, advancing only on explicit Next', () => {
  let record = newTutorial(tutorialRoom, 'ru', { kind: 'room', id: 'b'.repeat(24) });
  const snapshots: Partial<TutorialObservation>[] = [
    { placement: 'beam' },
    { design: { parts: [...starterParts, platform], links: [] } },
    { design: { parts: [...starterParts, platform, ball], links: [] } },
    { design: { parts: [...starterParts, { ...platform, x: 330 }, ball], links: [] } },
    { design: { parts: [...starterParts, { ...platform, x: 330, a: 0.3 }, ball], links: [] } },
    { phase: 'running' },
    { phase: 'paused' },
    { phase: 'edit' },
    { design: { parts: [...starterParts, platform, ball], links: [wire] } },
    { phase: 'running', signals: new Set(['tutorial-switch', 'tutorial-motor']) },
    { invitationRoom: tutorialRoom },
  ];
  let observation = tutorialObservation();
  for (const [index, delta] of snapshots.entries()) {
    observation = Object.assign({}, observation, delta);
    const previous = structuredClone(record);
    const achieved = observeTutorial(record, observation);
    expect(record).toEqual(previous);
    expect(achieved.index).toBe(index);
    expect(achieved.achieved).toBe(true);
    expect(observeTutorial(achieved, observation)).toBe(achieved);
    record = nextTutorial(achieved, observation);
    expect(record.index).toBe(index + 1);
    expect(record.achieved).toBe(false);
  }
  expect(record.outcomes).toEqual(Array.from({ length: 11 }, () => 'done'));
  expect(record.returnTo).toEqual({ kind: 'room', id: 'b'.repeat(24) });
  expect(record.language).toBe('ru');
  expect(nextTutorial(record, observation, true)).toBe(record);
  expect(observeTutorial(record, observation)).toBe(record);
});

it('records a skipped task honestly and permits educational navigation while disconnected', () => {
  const record = newTutorial(tutorialRoom);
  const snapshot = tutorialObservation({ connected: false, committed: false });
  expect(nextTutorial(record, snapshot)).toBe(record);
  const skipped = nextTutorial(record, snapshot, true);
  expect(skipped.index).toBe(1);
  expect(skipped.outcomes).toEqual(['skipped']);
  expect(skipped.achieved).toBe(false);
  const done = nextTutorial({ ...record, achieved: true }, snapshot, true);
  expect(done.outcomes).toEqual(['done']);
});

it('requires a genuine run before reset even when earlier tasks were skipped', () => {
  const edit = tutorialObservation();
  let record = nextTutorial(tutorialAt(6), edit, true);
  expect(observeTutorial(record, edit).achieved).toBe(false);
  record = observeTutorial(record, { ...edit, phase: 'running' });
  expect(record.resetArmed).toBe(true);
  expect(record.achieved).toBe(false);
  expect(observeTutorial(record, edit).achieved).toBe(true);
});
