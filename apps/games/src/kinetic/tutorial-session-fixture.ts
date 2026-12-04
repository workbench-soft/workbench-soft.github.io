import { vi } from 'vitest';
import { groupState } from './group-test-support.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { tutorialRoom } from './tutorial-test-fixtures.ts';
import { TUTORIAL_STORAGE_KEY } from './tutorial-storage.ts';
import type { TutorialRecord } from './tutorial-types.ts';
import type { EditorState } from './state.ts';

export function tutorialMemoryStorage(record?: TutorialRecord) {
  const values = new Map<string, string>();
  if (record) values.set(TUTORIAL_STORAGE_KEY, JSON.stringify(record));
  return {
    values,
    getItem: vi.fn<Storage['getItem']>((key) => values.get(key) ?? null),
    setItem: vi.fn<Storage['setItem']>((key, value) => {
      values.set(key, value);
    }),
    removeItem: vi.fn<Storage['removeItem']>((key) => {
      values.delete(key);
    }),
  };
}

export function tutorialSessionEnvironment(record?: TutorialRecord) {
  const local = tutorialMemoryStorage(record);
  const tab = tutorialMemoryStorage(record);
  vi.stubGlobal('window', { localStorage: local, sessionStorage: tab });
  vi.stubGlobal('navigator', { language: 'en-AU' });
  const assign = vi.fn<(url: string | URL) => void>();
  vi.stubGlobal('location', { href: `https://games.example.test/games/kinetic/?room=${tutorialRoom}`, assign });
  return { local, tab, assign };
}

export function tutorialEditor(room = tutorialRoom): EditorState {
  const state = Object.assign(groupState(), {
    room,
    activePointer: null,
    design: { parts: [], links: [] },
    placement: null,
    signals: new Set<string>(),
    sound: { enabled: false, status: 'muted' },
    yaw: 0,
    pitch: 0,
  });
  rememberSaveStatus(state, 'saved');
  return state;
}
