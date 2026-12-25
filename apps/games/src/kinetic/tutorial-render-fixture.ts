import { act } from 'preact/test-utils';
import type { EditorState } from './state.ts';
import { tutorialLibrary } from './tutorial-library.ts';
import { tutorialEditor } from './tutorial-session-fixture.ts';
import { TUTORIAL_STORAGE_KEY } from './tutorial-storage.ts';
import { tutorialAt } from './tutorial-test-fixtures.ts';
import { mountTutorial } from './tutorial-ui.ts';

export const nextStep = () => document.querySelector<HTMLButtonElement>('#tutorial-next')!;
export const guide = () => document.getElementById('tutorial-guide');
export const tutorialStatus = () => document.querySelector('.tutorial-status')?.textContent;

export const tutorialPage =
  '<main><h1>Workshop</h1><button id="tutorial-help">Help</button><div id="tutorial-root"></div></main>';

/** Mounts into tutorialPage a tutorial saved at its first step. */
export function startTutorial(): EditorState {
  const record = JSON.stringify(tutorialAt(0));
  localStorage.setItem(TUTORIAL_STORAGE_KEY, record);
  sessionStorage.setItem(TUTORIAL_STORAGE_KEY, record);
  const editor = tutorialEditor();
  Object.assign(editor.sound, { subscribe: () => () => {} });
  act(() => {
    mountTutorial(editor, false);
  });
  return editor;
}

export function closeTutorial() {
  act(() => {
    window.dispatchEvent(new Event('pagehide'));
  });
  tutorialLibrary.value = undefined;
  localStorage.clear();
  sessionStorage.clear();
  document.body.replaceChildren();
}
