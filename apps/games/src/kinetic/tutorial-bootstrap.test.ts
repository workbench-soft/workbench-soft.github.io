import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { bindTutorial } from './tutorial-bootstrap.ts';
import { tutorialAt, tutorialRoom } from './tutorial-test-fixtures.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';

const calls = vi.hoisted(() => ({
  mount: vi.fn<(state: unknown, learn: boolean) => { open: () => void }>(),
  open: vi.fn<() => void>(),
  feedback: vi.fn<(kind: string, message: string) => void>(),
}));
vi.mock('./tutorial-ui.ts', () => ({ mountTutorial: calls.mount }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: calls.feedback }));

beforeEach(() => {
  calls.open.mockReset();
  calls.feedback.mockReset();
  calls.mount.mockReset().mockImplementation(() => ({ open: calls.open }));
});
afterEach(() => vi.unstubAllGlobals());

function page(hash = '') {
  const button = new EventTarget();
  const replace = vi.fn<History['replaceState']>();
  vi.stubGlobal('location', new URL(`https://games.example.test/games/kinetic/?room=${tutorialRoom}${hash}`));
  vi.stubGlobal('history', { replaceState: replace });
  vi.stubGlobal('document', { getElementById: () => button });
  return { button, replace };
}

it('keeps the tutorial lazy for an existing workspace and mounts once on repeat Help opens', async () => {
  tutorialSessionEnvironment(tutorialAt(2, { room: 'p-bbbbbbbbbbbbbbbbbbbbbbbb' }));
  const { button } = page();
  const editor = tutorialEditor();
  bindTutorial(editor, false);
  expect(calls.mount).not.toHaveBeenCalled();
  button.dispatchEvent(new Event('click'));
  await vi.waitFor(() => expect(calls.open).toHaveBeenCalledTimes(1));
  button.dispatchEvent(new Event('click'));
  await vi.waitFor(() => expect(calls.open).toHaveBeenCalledTimes(2));
  expect(calls.mount).toHaveBeenCalledExactlyOnceWith(editor, false);
});

it('automatically resumes an active matching lesson without opening a blocking welcome dialog', async () => {
  tutorialSessionEnvironment(tutorialAt(4));
  page();
  const editor = tutorialEditor();
  bindTutorial(editor, false);
  await vi.waitFor(() => expect(calls.mount).toHaveBeenCalledExactlyOnceWith(editor, false));
  expect(calls.open).not.toHaveBeenCalled();
});

it('consumes only an explicit private #learn handoff and leaves the room query intact', async () => {
  tutorialSessionEnvironment();
  const { replace } = page('#learn');
  const editor = tutorialEditor();
  bindTutorial(editor, false);
  expect(replace).toHaveBeenCalledWith(null, '', '/games/kinetic/?room=' + tutorialRoom);
  await vi.waitFor(() => expect(calls.mount).toHaveBeenCalledExactlyOnceWith(editor, true));
  expect(calls.open).not.toHaveBeenCalled();
});

it('exposes a recoverable Help error and retries after a failed lazy mount', async () => {
  tutorialSessionEnvironment();
  const { button } = page();
  calls.mount.mockImplementationOnce(() => {
    throw Error('Chunk failed');
  });
  bindTutorial(tutorialEditor(), true);
  await vi.waitFor(() =>
    expect(calls.feedback).toHaveBeenCalledWith('notice', expect.stringContaining('Help could not load')),
  );
  button.dispatchEvent(new Event('click'));
  await vi.waitFor(() => expect(calls.open).toHaveBeenCalledTimes(1));
  expect(calls.mount).toHaveBeenCalledTimes(2);
});
