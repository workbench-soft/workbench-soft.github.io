import { afterEach, expect, it, vi } from 'vitest';
import { launchTutorial } from './tutorial-launch.ts';
import { readTutorialProgress } from './tutorial-browser-storage.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';
import { holdTutorialFork, tutorialForkRequest } from './tutorial-launch-fixture.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { tutorialAt } from './tutorial-test-fixtures.ts';

afterEach(() => vi.unstubAllGlobals());

it.each(['saving', 'waiting', 'local-saving', 'local-error', 'error', 'loading'] as const)(
  'refuses launch before requesting a room when source state is %s',
  async (status) => {
    const { assign, local, tab } = tutorialSessionEnvironment(tutorialAt(2));
    const request = tutorialForkRequest();
    const editor = tutorialEditor();
    rememberSaveStatus(editor, status);
    await expect(launchTutorial(editor, 'en')).rejects.toThrow('Wait for saved edits');
    expect(request).not.toHaveBeenCalled();
    expect(assign).not.toHaveBeenCalled();
    expect(local.setItem).not.toHaveBeenCalled();
    expect(tab.setItem).not.toHaveBeenCalled();
  },
);

it.each(['save', 'run', 'pointer', 'offline'] as const)(
  'preserves source and old lesson if a new %s starts during private-room creation',
  async (change) => {
    const original = tutorialAt(3);
    const { assign, local, tab } = tutorialSessionEnvironment(original);
    const { request, release } = holdTutorialFork();
    const editor = tutorialEditor();
    const pending = launchTutorial(editor, 'ru');
    expect(request).toHaveBeenCalledTimes(1);
    if (change === 'save') rememberSaveStatus(editor, 'saving');
    if (change === 'run') editor.phase = 'running';
    if (change === 'pointer') editor.activePointer = 5;
    if (change === 'offline') editor.connected = false;
    release();
    await expect(pending).rejects.toThrow('The workshop changed');
    expect(assign).not.toHaveBeenCalled();
    expect(local.setItem).not.toHaveBeenCalled();
    expect(tab.setItem).not.toHaveBeenCalled();
    expect(readTutorialProgress()).toEqual(original);
  },
);

it('cancels before a request or after its response without replacing progress or navigating', async () => {
  const original = tutorialAt(7);
  const { assign, local, tab } = tutorialSessionEnvironment(original);
  const { request, release } = holdTutorialFork();
  const editor = tutorialEditor();
  await launchTutorial(editor, 'en', undefined, () => false);
  expect(request).not.toHaveBeenCalled();
  let current = true;
  const pending = launchTutorial(editor, 'ru', undefined, () => current);
  current = false;
  release();
  await pending;
  expect(assign).not.toHaveBeenCalled();
  expect(local.setItem).not.toHaveBeenCalled();
  expect(tab.setItem).not.toHaveBeenCalled();
  expect(readTutorialProgress()).toEqual(original);
});
