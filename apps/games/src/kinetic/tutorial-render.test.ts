// @vitest-environment jsdom
import { act } from 'preact/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { mountTutorial } from './tutorial-ui.ts';
import { updateTutorial } from './tutorial-bridge.ts';
import { tutorialCopy } from './tutorial-copy.ts';
import { tutorialLibrary } from './tutorial-library.ts';
import { tutorialEditor } from './tutorial-session-fixture.ts';
import { loadTutorial, TUTORIAL_STORAGE_KEY } from './tutorial-storage.ts';
import { tutorialAt } from './tutorial-test-fixtures.ts';

vi.mock('./tutorial-camera.ts', () => ({ bindTutorialCamera: () => ({ update() {}, dispose() {} }) }));
vi.mock('./tutorial-target.ts', () => ({
  clearTutorialTarget() {},
  highlightTutorialTarget() {},
  showTutorialTarget() {},
}));

afterEach(() => {
  act(() => {
    window.dispatchEvent(new Event('pagehide'));
  });
  tutorialLibrary.value = undefined;
  localStorage.clear();
  sessionStorage.clear();
  document.body.replaceChildren();
});

function mounted() {
  document.body.innerHTML = '<button id="tutorial-help">Help</button><div id="tutorial-root"></div>';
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

const next = () => document.querySelector<HTMLButtonElement>('#tutorial-next')!;
const guide = () => document.getElementById('tutorial-guide');

it('hides a mounted guide on Stop while preserving the scene and restoring the full library', () => {
  const editor = mounted();
  const before = structuredClone(editor.design);
  expect(guide()?.dataset.step).toBe('inventory');
  expect(tutorialLibrary.peek()?.kinds).toEqual(['beam', 'ball']);
  act(() => document.getElementById('tutorial-stop')!.click());
  expect(loadTutorial(sessionStorage)?.active).toBe(false);
  expect(tutorialLibrary.peek()).toBeUndefined();
  expect(guide()).toBeNull();
  expect(document.activeElement?.id).toBe('tutorial-help');
  expect(editor.design).toEqual(before);
  expect(editor.send).not.toHaveBeenCalled();
});

it('updates completion and the next task without reopening Help or changing the session object', () => {
  const editor = mounted();
  expect(next().disabled).toBe(true);
  expect(document.querySelector('dialog')?.open).toBe(false);
  act(() => {
    editor.placement = 'beam';
    updateTutorial(editor);
  });
  expect(next().disabled).toBe(false);
  act(() => next().click());
  expect(guide()?.dataset.step).toBe('platform');
  expect(next().disabled).toBe(true);
  expect(editor.send).not.toHaveBeenCalled();
});

it('refreshes connection feedback even when the saved tutorial record does not change', () => {
  const editor = mounted();
  const before = sessionStorage.getItem(TUTORIAL_STORAGE_KEY);
  act(() => {
    editor.connected = false;
    updateTutorial(editor);
  });
  expect(document.querySelector('.tutorial-status')?.textContent).toBe(tutorialCopy('en').offline);
  expect(sessionStorage.getItem(TUTORIAL_STORAGE_KEY)).toBe(before);
  act(() => {
    editor.connected = true;
    updateTutorial(editor);
  });
  expect(document.querySelector('.tutorial-status')?.textContent).toBe(tutorialCopy('en').saved);
  expect(document.querySelector('dialog')?.open).toBe(false);
});
