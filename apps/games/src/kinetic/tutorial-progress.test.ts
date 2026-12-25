// @vitest-environment jsdom
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { updateTutorial } from './tutorial-bridge.ts';
import { closeTutorial, guide, nextStep, startTutorial, tutorialPage } from './tutorial-render-fixture.ts';

vi.mock('./tutorial-camera.ts', () => ({ bindTutorialCamera: () => ({ update() {}, dispose() {} }) }));
vi.mock('./tutorial-target.ts', () => ({
  clearTutorialTarget() {},
  highlightTutorialTarget() {},
  showTutorialTarget() {},
}));

let editor: EditorState;
const change = (values: Partial<EditorState>) =>
  act(() => {
    Object.assign(editor, values);
    updateTutorial(editor);
  });
afterEach(() => closeTutorial());

describe('Tutorial step once its task is done', () => {
  beforeEach(() => {
    document.body.innerHTML = tutorialPage;
    editor = startTutorial();
    change({ placement: 'beam' });
  });

  it('lets the person go on', () => {
    expect(nextStep().disabled).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Tutorial after Next', () => {
  beforeEach(() => {
    document.body.innerHTML = tutorialPage;
    editor = startTutorial();
    change({ placement: 'beam' });
    act(() => nextStep().click());
  });

  it('shows the next task', () => {
    expect(guide()?.dataset.step).toBe('platform');
    expect(nextStep().disabled).toBe(true);
    expect(editor.send).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
