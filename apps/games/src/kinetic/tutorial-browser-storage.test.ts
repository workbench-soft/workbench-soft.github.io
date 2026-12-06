import { afterEach, expect, it, vi } from 'vitest';
import { readTutorialProgress, saveTutorialProgress, tutorialProgressPersistent } from './tutorial-browser-storage.ts';
import { TutorialSession } from './tutorial-session.ts';
import { tutorialAt } from './tutorial-test-fixtures.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';
import { TUTORIAL_STORAGE_KEY } from './tutorial-storage.ts';

afterEach(() => vi.unstubAllGlobals());

it('keeps return identity and language across navigation when local quota is exhausted', () => {
  const { local } = tutorialSessionEnvironment();
  local.setItem.mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError');
  });
  const record = tutorialAt(4, {
    language: 'ru',
    returnTo: { kind: 'draft', id: '00000000-0000-4000-8000-000000000000' },
  });
  expect(saveTutorialProgress(record)).toEqual({ persistent: false, available: true });
  expect(readTutorialProgress()).toEqual(record);
  expect(tutorialProgressPersistent(record)).toBe(false);
  const session = new TutorialSession(tutorialEditor(), false, vi.fn<() => void>());
  expect(session.saved).toBe(false);
  expect(session.language).toBe('ru');
  expect(session.record?.returnTo).toEqual(record.returnTo);
});

it('prefers this tab’s valid progress and uses local progress if its tab record is corrupt', () => {
  const { local, tab } = tutorialSessionEnvironment(tutorialAt(2));
  tab.values.set(TUTORIAL_STORAGE_KEY, JSON.stringify(tutorialAt(5)));
  expect(readTutorialProgress()?.index).toBe(5);
  expect(tutorialProgressPersistent(readTutorialProgress()!)).toBe(false);
  tab.values.set(TUTORIAL_STORAGE_KEY, '{');
  expect(readTutorialProgress()?.index).toBe(2);
  expect(tutorialProgressPersistent(readTutorialProgress()!)).toBe(true);
  expect(local.setItem).not.toHaveBeenCalled();
});

it('uses local progress when tab storage is unavailable and rejects handoff when both stores fail', () => {
  const { local, tab } = tutorialSessionEnvironment();
  tab.setItem.mockImplementation(() => {
    throw Error('Blocked tab');
  });
  const record = tutorialAt(1);
  expect(saveTutorialProgress(record)).toEqual({ persistent: true, available: true });
  expect(readTutorialProgress()).toEqual(record);
  local.setItem.mockImplementation(() => {
    throw Error('Blocked local');
  });
  expect(saveTutorialProgress(tutorialAt(2))).toEqual({ persistent: false, available: false });
  expect(readTutorialProgress()).toEqual(record);
});

it('catches denied storage getters without throwing or claiming persistence', () => {
  vi.stubGlobal(
    'window',
    Object.defineProperties(
      {},
      {
        localStorage: {
          get() {
            throw Error('Denied');
          },
        },
        sessionStorage: {
          get() {
            throw Error('Denied');
          },
        },
      },
    ),
  );
  expect(readTutorialProgress()).toBeUndefined();
  expect(saveTutorialProgress(tutorialAt(0))).toEqual({ persistent: false, available: false });
});
