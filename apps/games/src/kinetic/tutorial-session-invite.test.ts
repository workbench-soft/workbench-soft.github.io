import { afterEach, expect, it, vi } from 'vitest';
import { TutorialSession } from './tutorial-session.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { tutorialAt, tutorialRoom } from './tutorial-test-fixtures.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';

afterEach(() => vi.unstubAllGlobals());

it('retains a confirmed invitation until the current edit finishes saving', () => {
  const { local } = tutorialSessionEnvironment(tutorialAt(10));
  const editor = tutorialEditor();
  const session = new TutorialSession(editor, false, vi.fn<() => void>());
  rememberSaveStatus(editor, 'saving');
  session.update(tutorialRoom);
  expect(session.record?.achieved).toBe(false);
  expect(local.setItem).not.toHaveBeenCalled();
  rememberSaveStatus(editor, 'saved');
  session.update();
  expect(session.record?.achieved).toBe(true);
  expect(local.setItem).toHaveBeenCalledTimes(1);
  session.update();
  expect(local.setItem).toHaveBeenCalledTimes(1);
});

it('does not credit other rooms, earlier steps, or events received while stopped', () => {
  tutorialSessionEnvironment(tutorialAt(9));
  const session = new TutorialSession(tutorialEditor(), false, vi.fn<() => void>());
  session.update(tutorialRoom);
  session.advance(true);
  expect(session.record?.index).toBe(10);
  session.update('p-bbbbbbbbbbbbbbbbbbbbbbbb');
  expect(session.record?.achieved).toBe(false);
  session.setActive(false);
  session.update(tutorialRoom);
  session.setActive(true);
  expect(session.record?.achieved).toBe(false);
});

it.each(['stop', 'skip'] as const)('clears a pending invitation when the learner chooses %s', (action) => {
  tutorialSessionEnvironment(tutorialAt(10));
  const editor = tutorialEditor();
  const session = new TutorialSession(editor, false, vi.fn<() => void>());
  rememberSaveStatus(editor, 'saving');
  session.update(tutorialRoom);
  if (action === 'stop') {
    session.setActive(false);
    session.setActive(true);
  } else session.advance(true);
  rememberSaveStatus(editor, 'saved');
  session.update();
  expect(session.record?.achieved).toBe(false);
  expect(session.record?.outcomes.at(-1)).toBe(action === 'skip' ? 'skipped' : 'done');
});
