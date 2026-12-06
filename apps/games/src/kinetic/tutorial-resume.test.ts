import { afterEach, expect, it, vi } from 'vitest';
import { resumeTutorial } from './tutorial-launch.ts';
import { readTutorialProgress } from './tutorial-browser-storage.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';
import { tutorialAt, tutorialRoom } from './tutorial-test-fixtures.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { captureView, VIEW_KEY } from './view-preferences.ts';

afterEach(() => vi.unstubAllGlobals());

it('reactivates a stopped tutorial before cross-room navigation, retaining its lesson, return identity and camera', () => {
  const record = tutorialAt(4, {
    active: false,
    language: 'ru',
    achieved: true,
    outcomes: ['done', 'done', 'skipped', 'done'],
    returnTo: { kind: 'draft', id: '00000000-0000-4000-8000-000000000000' },
    platform: { id: 'platform-a', x: 200, y: 300, a: 0.5 },
  });
  const { local, assign } = tutorialSessionEnvironment(record);
  const editor = tutorialEditor('p-bbbbbbbbbbbbbbbbbbbbbbbb');
  const sourceView = captureView(editor);
  local.values.set(VIEW_KEY, 'saved camera');
  vi.stubGlobal('location', {
    href: `https://games.example.test/games/kinetic/?room=${editor.room}&new=1#invite=secret`,
    assign,
  });
  resumeTutorial(editor, record);
  expect(readTutorialProgress()).toEqual({ ...record, active: true });
  expect(record.active).toBe(false);
  expect(String(assign.mock.calls[0][0])).toBe(`https://games.example.test/games/kinetic/?room=${tutorialRoom}`);
  expect(local.values.get(VIEW_KEY)).toBe('saved camera');
  expect(captureView(editor)).toEqual(sourceView);
});

it('refuses resume while source edits are pending without replacing progress or navigating', () => {
  const record = tutorialAt(7, { active: false, resetArmed: true });
  const { local, tab, assign } = tutorialSessionEnvironment(record);
  const editor = tutorialEditor('p-bbbbbbbbbbbbbbbbbbbbbbbb');
  rememberSaveStatus(editor, 'waiting');
  expect(() => resumeTutorial(editor, record)).toThrow('Wait for saved edits');
  expect(local.setItem).not.toHaveBeenCalled();
  expect(tab.setItem).not.toHaveBeenCalled();
  expect(assign).not.toHaveBeenCalled();
  expect(readTutorialProgress()).toEqual(record);
});

it('does not navigate when reactivation cannot be stored in either persistence channel', () => {
  const record = tutorialAt(3, { active: false });
  const { local, tab, assign } = tutorialSessionEnvironment(record);
  local.setItem.mockImplementation(() => {
    throw Error('Local denied');
  });
  tab.setItem.mockImplementation(() => {
    throw Error('Tab denied');
  });
  expect(() => resumeTutorial(tutorialEditor('p-bbbbbbbbbbbbbbbbbbbbbbbb'), record)).toThrow(
    'Browser storage is unavailable',
  );
  expect(assign).not.toHaveBeenCalled();
  expect(readTutorialProgress()).toEqual(record);
});

it('resumes through tab storage when local quota is full and rejects invalid tutorial identities before saving', () => {
  const record = tutorialAt(5, { active: false, language: 'ru' });
  const { local, tab, assign } = tutorialSessionEnvironment(record);
  const editor = tutorialEditor('p-bbbbbbbbbbbbbbbbbbbbbbbb');
  expect(() => resumeTutorial(editor, { ...record, room: 'https://outside.example/' })).toThrow(
    'Invalid tutorial progress',
  );
  expect(local.setItem).not.toHaveBeenCalled();
  expect(tab.setItem).not.toHaveBeenCalled();
  local.setItem.mockImplementation(() => {
    throw Error('Quota');
  });
  resumeTutorial(editor, record);
  expect(readTutorialProgress()).toEqual({ ...record, active: true });
  expect(assign).toHaveBeenCalledTimes(1);
});
