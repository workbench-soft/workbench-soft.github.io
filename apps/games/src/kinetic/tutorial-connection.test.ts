// @vitest-environment jsdom
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { updateTutorial } from './tutorial-bridge.ts';
import { tutorialCopy } from './tutorial-copy.ts';
import { closeTutorial, startTutorial, tutorialPage, tutorialStatus } from './tutorial-render-fixture.ts';
import { TUTORIAL_STORAGE_KEY } from './tutorial-storage.ts';

vi.mock('./tutorial-camera.ts', () => ({ bindTutorialCamera: () => ({ update() {}, dispose() {} }) }));
vi.mock('./tutorial-target.ts', () => ({
  clearTutorialTarget() {},
  highlightTutorialTarget() {},
  showTutorialTarget() {},
}));

const copy = tutorialCopy('en');
let editor: EditorState;
const change = (values: Partial<EditorState>) =>
  act(() => {
    Object.assign(editor, values);
    updateTutorial(editor);
  });
afterEach(() => closeTutorial());

describe('Tutorial while the connection is down', () => {
  let before: string | null;

  beforeEach(() => {
    document.body.innerHTML = tutorialPage;
    editor = startTutorial();
    before = sessionStorage.getItem(TUTORIAL_STORAGE_KEY);
    change({ connected: false });
  });

  it('says so although the saved record does not change', () => {
    expect(tutorialStatus()).toBe(copy.offline);
    expect(sessionStorage.getItem(TUTORIAL_STORAGE_KEY)).toBe(before);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Tutorial once the connection is back', () => {
  beforeEach(() => {
    document.body.innerHTML = tutorialPage;
    editor = startTutorial();
    change({ connected: false });
    change({ connected: true });
  });

  it('says that the work is saved and keeps Help closed', () => {
    expect(tutorialStatus()).toBe(copy.saved);
    expect(document.querySelector('dialog')?.open).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
