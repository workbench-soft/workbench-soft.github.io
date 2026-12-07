import { browserStorage } from './library-preferences.ts';
import { decodeTutorial } from './tutorial-record.ts';
import { loadTutorial, saveTutorial, TUTORIAL_STORAGE_KEY } from './tutorial-storage.ts';
import type { TutorialRecord } from './tutorial-types.ts';

const STALE_TAB_KEY = 'kinetic-tutorial-stale-tab-v1';
function tabStorage(): Storage | undefined {
  try {
    return window.sessionStorage;
  } catch {
    return;
  }
}

export function readTutorialProgress(): TutorialRecord | undefined {
  const tab = loadTutorial(tabStorage());
  try {
    if (tab && browserStorage()?.getItem(STALE_TAB_KEY) !== JSON.stringify(tab)) return tab;
  } catch {
    if (tab) return tab;
  }
  return loadTutorial(browserStorage());
}

export function tutorialProgressPersistent(record: TutorialRecord): boolean {
  const local = loadTutorial(browserStorage());
  return !!local && JSON.stringify(local) === JSON.stringify(decodeTutorial(record));
}

export function saveTutorialProgress(record: TutorialRecord) {
  const persistent = saveTutorial(browserStorage(), record);
  const storage = tabStorage();
  const tab = saveTutorial(storage, record);
  if (tab) {
    try {
      const local = browserStorage();
      if (local?.getItem(STALE_TAB_KEY) === JSON.stringify(decodeTutorial(record))) local.removeItem(STALE_TAB_KEY);
    } catch {
      // The selected-record check below refuses an ambiguous handoff.
    }
  }
  if (persistent && !tab) {
    try {
      storage?.removeItem(TUTORIAL_STORAGE_KEY);
    } catch {
      // Some browsers allow reads but deny all writes, including removal.
    }
    const stale = loadTutorial(storage);
    if (stale) {
      try {
        browserStorage()?.setItem(STALE_TAB_KEY, JSON.stringify(stale));
      } catch {
        return { persistent, available: false };
      }
    }
  }
  const selected = readTutorialProgress();
  const matches = JSON.stringify(selected) === JSON.stringify(decodeTutorial(record));
  return { persistent, available: (persistent || tab) && matches };
}
export function clearTutorialProgress() {
  const stores = [browserStorage(), tabStorage()].filter((store): store is Storage => !!store);
  let cleared = stores.length > 0;
  for (const store of stores) {
    try {
      if (store.getItem(TUTORIAL_STORAGE_KEY) !== null) store.removeItem(TUTORIAL_STORAGE_KEY);
      if (store.getItem(TUTORIAL_STORAGE_KEY) !== null) cleared = false;
    } catch {
      cleared = false;
    }
  }
  return cleared;
}

const REPLAY_KEY = 'kinetic-tutorial-replay-v1';
export function queueTutorialWelcome() {
  for (const store of [browserStorage(), tabStorage()]) {
    try {
      if (!store) continue;
      store.setItem(REPLAY_KEY, '1');
      return true;
    } catch {
      // Try the session fallback.
    }
  }
  return false;
}
export function consumeTutorialWelcome() {
  let replay = false;
  for (const store of [browserStorage(), tabStorage()]) {
    try {
      if (store?.getItem(REPLAY_KEY) !== '1') continue;
      store.removeItem(REPLAY_KEY);
      replay = true;
    } catch {
      // Never block editor startup.
    }
  }
  return replay;
}
