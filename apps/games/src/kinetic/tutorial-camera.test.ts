import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { bindTutorialCamera } from './tutorial-camera.ts';
import { TutorialSession } from './tutorial-session.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';
import { showTutorialStarter, tutorialResizeObserver } from './tutorial-camera-fixture.ts';
import { tutorialAt } from './tutorial-test-fixtures.ts';
import { rememberSaveStatus } from './save-status-state.ts';

const calls = vi.hoisted(() => ({ fit: vi.fn<(state: unknown) => void>() }));
vi.mock('./viewport.ts', () => ({ fit: calls.fit }));
beforeEach(() => calls.fit.mockReset());
afterEach(() => vi.unstubAllGlobals());

it('fits exactly once after a fresh lesson has committed starter parts and usable dimensions', () => {
  tutorialSessionEnvironment(tutorialAt(0));
  const observer = tutorialResizeObserver();
  const editor = tutorialEditor();
  const session = new TutorialSession(editor, false, vi.fn<() => void>());
  const camera = bindTutorialCamera(session, true);
  camera.update();
  expect(calls.fit).not.toHaveBeenCalled();
  showTutorialStarter(editor);
  editor.width = 1;
  observer.resize();
  expect(calls.fit).not.toHaveBeenCalled();
  editor.width = 960;
  editor.height = 1;
  observer.resize();
  expect(calls.fit).not.toHaveBeenCalled();
  editor.height = 620;
  rememberSaveStatus(editor, 'saving');
  observer.resize();
  expect(calls.fit).not.toHaveBeenCalled();
  rememberSaveStatus(editor, 'saved');
  observer.resize();
  expect(calls.fit).toHaveBeenCalledExactlyOnceWith(editor);
  expect(observer.observe).toHaveBeenCalledExactlyOnceWith(editor.board);
  for (let index = 0; index < 10; index++) {
    camera.update();
    observer.resize();
  }
  expect(calls.fit).toHaveBeenCalledTimes(1);
  expect(observer.disconnect).toHaveBeenCalledTimes(1);
});

it.each([
  { fresh: false, index: 0, active: true, foreign: false },
  { fresh: true, index: 1, active: true, foreign: false },
  { fresh: true, index: 0, active: false, foreign: false },
  { fresh: true, index: 0, active: true, foreign: true },
])('preserves the user camera for a non-fresh or unmatched lesson: %j', ({ fresh, index, active, foreign }) => {
  tutorialSessionEnvironment(tutorialAt(index, { active }));
  const observer = tutorialResizeObserver();
  const editor = tutorialEditor(foreign ? 'p-bbbbbbbbbbbbbbbbbbbbbbbb' : undefined);
  showTutorialStarter(editor);
  const camera = bindTutorialCamera(new TutorialSession(editor, false, vi.fn<() => void>()), fresh);
  camera.update();
  observer.resize();
  expect(calls.fit).not.toHaveBeenCalled();
  expect(observer.observe).not.toHaveBeenCalled();
});

it.each(['stop', 'skip', 'dispose'] as const)(
  'cancels pending fitting permanently on %s, including queued resize callbacks',
  (action) => {
    tutorialSessionEnvironment(tutorialAt(0));
    const observer = tutorialResizeObserver();
    const editor = tutorialEditor();
    editor.width = 1;
    let camera: ReturnType<typeof bindTutorialCamera>;
    const session = new TutorialSession(editor, false, () => camera?.update());
    camera = bindTutorialCamera(session, true);
    if (action === 'stop') {
      session.setActive(false);
      session.setActive(true);
    }
    if (action === 'skip') session.advance(true);
    if (action === 'dispose') camera.dispose();
    showTutorialStarter(editor);
    editor.width = 960;
    camera.update();
    observer.resize();
    expect(calls.fit).not.toHaveBeenCalled();
    expect(observer.disconnect).toHaveBeenCalled();
  },
);
