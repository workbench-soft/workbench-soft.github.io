import { browserStorage } from './library-preferences.ts';
import { tabStorage } from './tutorial-browser-storage.ts';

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
      // An inaccessible reminder must not block editor startup.
    }
  }
  return replay;
}
