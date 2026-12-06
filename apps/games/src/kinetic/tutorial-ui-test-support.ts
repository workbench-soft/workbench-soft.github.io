import { vi } from 'vitest';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';
import { TUTORIAL_STORAGE_KEY, loadTutorial } from './tutorial-storage.ts';
import type { TutorialRecord } from './tutorial-types.ts';

export function tutorialUiEnvironment(record: TutorialRecord) {
  const storage = tutorialSessionEnvironment(record);
  const events = Object.assign(new EventTarget(), window);
  const root = {};
  vi.stubGlobal('window', events);
  vi.stubGlobal('document', { getElementById: (id: string) => (id === 'tutorial-root' ? root : null) });
  const editor = tutorialEditor();
  Object.assign(editor.sound, { subscribe: () => () => {} });
  return {
    editor,
    transition: (type: 'pagehide' | 'pageshow', persisted: boolean) =>
      events.dispatchEvent(Object.assign(new Event(type), { persisted })),
    stored: () => loadTutorial(storage.tab),
    write: (next?: TutorialRecord) => {
      for (const target of [storage.local, storage.tab]) {
        if (next) target.values.set(TUTORIAL_STORAGE_KEY, JSON.stringify(next));
        else target.values.delete(TUTORIAL_STORAGE_KEY);
      }
    },
  };
}
