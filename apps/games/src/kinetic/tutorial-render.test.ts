// @vitest-environment jsdom
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { updateTutorial } from './tutorial-bridge.ts';
import { tutorialLibrary } from './tutorial-library.ts';
import { closeTutorial, guide, nextStep, startTutorial, tutorialPage } from './tutorial-render-fixture.ts';
import { loadTutorial } from './tutorial-storage.ts';

vi.mock('./tutorial-camera.ts', () => ({ bindTutorialCamera: () => ({ update() {}, dispose() {} }) }));
vi.mock('./tutorial-target.ts', () => ({
  clearTutorialTarget() {},
  highlightTutorialTarget() {},
  showTutorialTarget() {},
}));

let editor: EditorState;
let library: typeof tutorialLibrary.value;
afterEach(() => closeTutorial());

describe('Tutorial guide on its first step', () => {
  beforeEach(() => {
    document.body.innerHTML = tutorialPage;
    editor = startTutorial();
    act(() => updateTutorial(editor));
    library = tutorialLibrary.peek();
  });

  it('shows the step with only its parts and keeps Help closed', () => {
    expect(guide()?.dataset.step).toBe('inventory');
    expect(library?.kinds).toEqual(['beam', 'ball']);
    expect(nextStep().disabled).toBe(true);
    expect(document.querySelector('dialog')?.open).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Tutorial guide after Stop', () => {
  let before: EditorState['design'];

  beforeEach(() => {
    document.body.innerHTML = tutorialPage;
    editor = startTutorial();
    before = structuredClone(editor.design);
    act(() => document.getElementById('tutorial-stop')!.click());
    library = tutorialLibrary.peek();
  });

  it('hides while preserving the scene and restoring the full library', () => {
    expect(loadTutorial(sessionStorage)?.active).toBe(false);
    expect(library).toBeUndefined();
    expect(guide()).toBeNull();
    expect(document.activeElement?.id).toBe('tutorial-help');
    expect(editor.design).toEqual(before);
    expect(editor.send).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
