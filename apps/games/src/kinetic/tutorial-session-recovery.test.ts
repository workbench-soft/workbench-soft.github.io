import { afterEach, expect, it, vi } from 'vitest';
import { TutorialSession } from './tutorial-session.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';
import { starterParts, tutorialAt, wire } from './tutorial-test-fixtures.ts';

afterEach(() => vi.unstubAllGlobals());

it('refreshes changed placement recovery without completing a task or writing progress', () => {
  const { local, tab } = tutorialSessionEnvironment(tutorialAt(1));
  const editor = tutorialEditor();
  editor.placement = 'beam';
  const changed = vi.fn<() => void>();
  const session = new TutorialSession(editor, false, changed);
  session.update();
  changed.mockClear();
  editor.placement = null;
  session.update();
  expect(changed).toHaveBeenCalledTimes(1);
  expect(session.record?.achieved).toBe(false);
  expect(local.setItem).not.toHaveBeenCalled();
  expect(tab.setItem).not.toHaveBeenCalled();
  for (let index = 0; index < 100; index++) session.update();
  expect(changed).toHaveBeenCalledTimes(1);
});

it('refreshes a new phase even when availability, leave permission and objective status are unchanged', () => {
  tutorialSessionEnvironment(tutorialAt(6));
  const editor = tutorialEditor();
  const changed = vi.fn<() => void>();
  const session = new TutorialSession(editor, false, changed);
  session.update();
  changed.mockClear();
  editor.phase = 'timeout';
  session.update();
  expect(session.availability).toBe('ready');
  expect(session.canLeave).toBe(true);
  expect(session.record?.achieved).toBe(false);
  expect(changed).toHaveBeenCalledTimes(1);
});

it('refreshes wire and switch recovery changes while ignoring identical simulation frames', () => {
  const { local, tab } = tutorialSessionEnvironment(tutorialAt(9));
  const editor = tutorialEditor();
  editor.design.parts = structuredClone(starterParts);
  const changed = vi.fn<() => void>();
  const session = new TutorialSession(editor, false, changed);
  session.update();
  changed.mockClear();
  editor.design.links = [wire];
  session.update();
  expect(changed).toHaveBeenCalledTimes(1);
  editor.design.parts = starterParts.map((part) => (part.id === wire.from ? { ...part, switchOn: true } : part));
  session.update();
  expect(changed).toHaveBeenCalledTimes(2);
  editor.design.parts = starterParts.slice(1);
  session.update();
  expect(changed).toHaveBeenCalledTimes(3);
  for (let index = 0; index < 100; index++) {
    editor.signals = new Set(['unrelated']);
    session.update();
  }
  expect(changed).toHaveBeenCalledTimes(3);
  expect(local.setItem).not.toHaveBeenCalled();
  expect(tab.setItem).not.toHaveBeenCalled();
});
