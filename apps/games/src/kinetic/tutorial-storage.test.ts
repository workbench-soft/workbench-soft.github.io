import { expect, it, vi } from 'vitest';
import { newTutorial } from './tutorial-model.ts';
import { loadTutorial, saveTutorial, TUTORIAL_STORAGE_KEY, TUTORIAL_STORAGE_LIMIT } from './tutorial-storage.ts';
import { tutorialAt, tutorialRoom } from './tutorial-test-fixtures.ts';

it('restores progress, language, dismissal, original project and precise baselines', () => {
  const record = tutorialAt(7, {
    active: false,
    language: 'ru',
    resetArmed: true,
    outcomes: ['done', 'done', 'skipped', 'done', 'done', 'done', 'done'],
    platform: { id: 'learned', x: -140.25, y: 300.75, a: Math.PI / 8 },
    returnTo: { kind: 'draft', id: '00000000-0000-4000-8000-000000000000' },
  });
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
  expect(saveTutorial(storage, record)).toBe(true);
  expect([...values.keys()]).toEqual([TUTORIAL_STORAGE_KEY]);
  expect(values.get(TUTORIAL_STORAGE_KEY)!.length).toBeLessThan(TUTORIAL_STORAGE_LIMIT);
  expect(loadTutorial(storage)).toEqual(record);
  expect(saveTutorial(storage, tutorialAt(11))).toBe(true);
  expect(loadTutorial(storage)?.outcomes).toHaveLength(11);
});

it('degrades honestly to session-only when preferences are blocked or full', () => {
  const record = newTutorial(tutorialRoom);
  expect(loadTutorial()).toBeUndefined();
  expect(saveTutorial(undefined, record)).toBe(false);
  const blocked = {
    getItem: () => {
      throw new DOMException('Blocked', 'SecurityError');
    },
    setItem: () => {
      throw new DOMException('Full', 'QuotaExceededError');
    },
  };
  expect(loadTutorial(blocked)).toBeUndefined();
  expect(saveTutorial(blocked, record)).toBe(false);
  expect(record).toEqual(newTutorial(tutorialRoom));
});

it.each(['{', 'null', '[]', '"text"', ' '.repeat(TUTORIAL_STORAGE_LIMIT + 1)])(
  'ignores corrupt or oversized data',
  (raw) => {
    expect(loadTutorial({ getItem: () => raw })).toBeUndefined();
  },
);

it('never writes invalid progress and strips accidental private or unbounded fields', () => {
  const setItem = vi.fn<Storage['setItem']>();
  expect(saveTutorial({ setItem }, { ...newTutorial(tutorialRoom), index: 99 })).toBe(false);
  expect(setItem).not.toHaveBeenCalled();
  const record = { ...newTutorial(tutorialRoom), token: 'secret', blueprint: 'x'.repeat(10000) };
  expect(saveTutorial({ setItem }, record)).toBe(true);
  expect(setItem).toHaveBeenCalledWith(TUTORIAL_STORAGE_KEY, JSON.stringify(newTutorial(tutorialRoom)));
});
