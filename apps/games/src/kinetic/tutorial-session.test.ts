import { afterEach, expect, it, vi } from 'vitest';
import { TutorialSession } from './tutorial-session.ts';
import { loadTutorial } from './tutorial-storage.ts';
import { tutorialAt, platform } from './tutorial-test-fixtures.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';

afterEach(() => vi.unstubAllGlobals());

it('persists explicit reactivation before any task changes so reload can resume', () => {
  const { local, tab } = tutorialSessionEnvironment(tutorialAt(3, { active: false, language: 'ru' }));
  const session = new TutorialSession(tutorialEditor(), true, vi.fn<() => void>());
  expect(session.active).toBe(true);
  expect(session.language).toBe('ru');
  expect(loadTutorial(local)?.active).toBe(true);
  expect(loadTutorial(tab)?.index).toBe(3);
  expect(new TutorialSession(tutorialEditor(), false, vi.fn<() => void>()).active).toBe(true);
});

it('preserves another room’s lesson and never advances it from this editor', () => {
  const original = tutorialAt(0);
  const { local, tab } = tutorialSessionEnvironment(original);
  const editor = tutorialEditor('p-bbbbbbbbbbbbbbbbbbbbbbbb');
  const session = new TutorialSession(editor, false, vi.fn<() => void>());
  editor.placement = 'beam';
  session.update();
  session.advance(true);
  session.setActive(false);
  expect(session.active).toBe(false);
  expect(session.record).toEqual(original);
  expect(local.setItem).not.toHaveBeenCalled();
  expect(tab.setItem).not.toHaveBeenCalled();
});

it('does zero writes or notifications for repeated states, and batches a transition into one update', () => {
  const { local, tab } = tutorialSessionEnvironment(tutorialAt(0));
  const changed = vi.fn<() => void>();
  const editor = tutorialEditor();
  const session = new TutorialSession(editor, false, changed);
  session.update();
  changed.mockClear();
  for (let index = 0; index < 100; index++) session.update();
  expect(changed).not.toHaveBeenCalled();
  expect(local.setItem).not.toHaveBeenCalled();
  editor.placement = 'beam';
  editor.design.parts = [platform];
  session.update();
  local.setItem.mockClear();
  tab.setItem.mockClear();
  changed.mockClear();
  session.advance();
  expect(session.record).toMatchObject({ index: 1, achieved: true });
  expect(local.setItem).toHaveBeenCalledTimes(1);
  expect(tab.setItem).toHaveBeenCalledTimes(1);
  expect(changed).toHaveBeenCalledTimes(1);
  session.setActive(true);
  session.setLanguage('en');
  session.update();
  expect(local.setItem).toHaveBeenCalledTimes(1);
  expect(changed).toHaveBeenCalledTimes(1);
});

it('stops, resumes, and changes language without duplicate state writes or notifications', () => {
  const { local, tab } = tutorialSessionEnvironment(tutorialAt(1));
  const changed = vi.fn<() => void>();
  const editor = tutorialEditor();
  const session = new TutorialSession(editor, false, changed);
  session.update();
  changed.mockClear();
  session.setActive(false);
  session.setActive(false);
  editor.design.parts = [platform];
  session.update();
  expect(session.record?.achieved).toBe(false);
  expect(local.setItem).toHaveBeenCalledTimes(1);
  expect(changed).toHaveBeenCalledTimes(1);
  session.setActive(true);
  expect(session.record?.achieved).toBe(true);
  expect(changed).toHaveBeenCalledTimes(2);
  session.setLanguage('ru');
  expect(session.language).toBe('ru');
  expect(loadTutorial(tab)?.language).toBe('ru');
  expect(changed).toHaveBeenCalledTimes(3);
});
