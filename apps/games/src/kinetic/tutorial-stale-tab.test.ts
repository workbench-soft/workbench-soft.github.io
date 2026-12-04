import { afterEach, expect, it, vi } from 'vitest';
import { readTutorialProgress, saveTutorialProgress } from './tutorial-browser-storage.ts';
import { tutorialAt } from './tutorial-test-fixtures.ts';
import { tutorialSessionEnvironment } from './tutorial-session-fixture.ts';

afterEach(() => vi.unstubAllGlobals());

it('invalidates old tab progress when tab quota fails but the new durable handoff succeeds', () => {
  const { tab } = tutorialSessionEnvironment(tutorialAt(5, { language: 'en' }));
  tab.setItem.mockImplementation(() => {
    throw Error('Tab quota');
  });
  const next = tutorialAt(0, { room: 'p-bbbbbbbbbbbbbbbbbbbbbbbb', language: 'ru' });
  expect(saveTutorialProgress(next)).toEqual({ persistent: true, available: true });
  expect(tab.removeItem).toHaveBeenCalledTimes(1);
  expect(readTutorialProgress()).toEqual(next);
});

it('invalidates exactly the stale readable tab record even when its removal is denied', () => {
  const { local, tab } = tutorialSessionEnvironment(tutorialAt(5));
  tab.setItem.mockImplementation(() => {
    throw Error('Read only');
  });
  tab.removeItem.mockImplementation(() => {
    throw Error('Read only');
  });
  const next = tutorialAt(0, { room: 'p-bbbbbbbbbbbbbbbbbbbbbbbb', language: 'ru' });
  expect(saveTutorialProgress(next)).toEqual({ persistent: true, available: true });
  expect(readTutorialProgress()).toEqual(next);
  const distinctTab = tutorialAt(6);
  const stored = [...tab.values.keys()][0];
  tab.values.set(stored, JSON.stringify(distinctTab));
  expect(readTutorialProgress()).toEqual(distinctTab);
  expect(local.values.size).toBe(2);
});

it('refuses handoff if it cannot invalidate stale tab data instead of navigating into the wrong lesson', () => {
  const original = tutorialAt(5);
  const { local, tab } = tutorialSessionEnvironment(original);
  tab.setItem.mockImplementation(() => {
    throw Error('Read only');
  });
  tab.removeItem.mockImplementation(() => {
    throw Error('Read only');
  });
  local.setItem
    .mockImplementationOnce((key, value) => {
      local.values.set(key, value);
    })
    .mockImplementation(() => {
      throw Error('No room for marker');
    });
  expect(saveTutorialProgress(tutorialAt(1))).toEqual({ persistent: true, available: false });
  expect(readTutorialProgress()).toEqual(original);
});

it('clears a matching invalidation when recovered tab storage intentionally restores the earlier preference', () => {
  const original = tutorialAt(5, { language: 'en' });
  const { local, tab } = tutorialSessionEnvironment(original);
  tab.setItem.mockImplementationOnce(() => {
    throw Error('Read only');
  });
  tab.removeItem.mockImplementationOnce(() => {
    throw Error('Read only');
  });
  expect(saveTutorialProgress({ ...original, language: 'ru' }).available).toBe(true);
  local.setItem.mockImplementationOnce(() => {
    throw Error('Local quota');
  });
  expect(saveTutorialProgress(original)).toEqual({ persistent: false, available: true });
  expect(readTutorialProgress()).toEqual(original);
});
