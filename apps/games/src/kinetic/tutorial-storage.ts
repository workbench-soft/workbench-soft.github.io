import { decodeTutorial } from './tutorial-record.ts';
import type { TutorialRecord } from './tutorial-types.ts';

export const TUTORIAL_STORAGE_KEY = 'kinetic-tutorial-v1';
export const TUTORIAL_STORAGE_LIMIT = 4096;

export function loadTutorial(storage?: Pick<Storage, 'getItem'>): TutorialRecord | undefined {
  try {
    const raw = storage?.getItem(TUTORIAL_STORAGE_KEY);
    if (!raw || raw.length > TUTORIAL_STORAGE_LIMIT) return;
    return decodeTutorial(JSON.parse(raw));
  } catch {
    return;
  }
}

export function saveTutorial(storage: Pick<Storage, 'setItem'> | undefined, record: TutorialRecord): boolean {
  if (!storage) return false;
  try {
    const valid = decodeTutorial(record);
    if (!valid) return false;
    const raw = JSON.stringify(valid);
    if (raw.length > TUTORIAL_STORAGE_LIMIT) return false;
    storage.setItem(TUTORIAL_STORAGE_KEY, raw);
    return true;
  } catch {
    return false;
  }
}
