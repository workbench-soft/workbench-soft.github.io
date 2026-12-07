import { afterEach, expect, it, vi } from 'vitest';
import { clearTutorialProgress, readTutorialProgress } from './tutorial-browser-storage.ts';
import { consumeTutorialWelcome, queueTutorialWelcome } from './tutorial-replay.ts';
import { TutorialSession } from './tutorial-session.ts';
import { tutorialAt } from './tutorial-test-fixtures.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';

afterEach(() => vi.unstubAllGlobals());

it('clears both saved records and the active guide without removing workshop data', () => {
  const { local, tab } = tutorialSessionEnvironment(tutorialAt(4));
  local.values.set('workshop-example', 'keep');
  tab.values.set('draft-example', 'keep');
  const editor = tutorialEditor();
  const design = editor.design;
  const changed = vi.fn<() => void>();
  const session = new TutorialSession(editor, false, changed);
  expect(session.active).toBe(true);
  expect(clearTutorialProgress()).toBe(true);
  session.resetProgress();
  expect(session.record).toBeUndefined();
  expect(session.active).toBeFalsy();
  expect(changed).toHaveBeenCalledTimes(1);
  session.update();
  expect(readTutorialProgress()).toBeUndefined();
  expect(editor.design).toBe(design);
  expect(local.values.get('workshop-example')).toBe('keep');
  expect(tab.values.get('draft-example')).toBe('keep');
});

it('does not claim to clear a record that browser storage refuses to remove', () => {
  const { local } = tutorialSessionEnvironment(tutorialAt(3));
  local.removeItem.mockImplementation(() => {
    throw Error('Read only');
  });
  expect(clearTutorialProgress()).toBe(false);
  expect(readTutorialProgress()?.index).toBe(3);
});

it('queues the welcome once, even when no tutorial was started', () => {
  tutorialSessionEnvironment();
  expect(clearTutorialProgress()).toBe(true);
  expect(queueTutorialWelcome()).toBe(true);
  expect(consumeTutorialWelcome()).toBe(true);
  expect(consumeTutorialWelcome()).toBe(false);
});

it('falls back to session storage for the welcome reminder', () => {
  const { local } = tutorialSessionEnvironment();
  local.setItem.mockImplementation(() => {
    throw Error('Read only');
  });
  expect(queueTutorialWelcome()).toBe(true);
  expect(consumeTutorialWelcome()).toBe(true);
  expect(consumeTutorialWelcome()).toBe(false);
});
