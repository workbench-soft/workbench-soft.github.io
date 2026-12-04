import { afterEach, expect, it, vi } from 'vitest';
import { leaveTutorial, tutorialDestinationUrl, tutorialReturnTarget } from './tutorial-launch.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';
import { tutorialRoom } from './tutorial-test-fixtures.ts';
import { rememberSaveStatus } from './save-status-state.ts';

afterEach(() => vi.unstubAllGlobals());

it('keeps destination paths same-origin and removes invitation tokens and unrelated query state', () => {
  const url = new URL(
    `https://games.example.test/games/kinetic/?room=${tutorialRoom}&new=1&secret=private#invite=token`,
  );
  const room = tutorialDestinationUrl({ kind: 'room', id: 'b'.repeat(24) }, url);
  expect(room.href).toBe('https://games.example.test/games/kinetic/?room=' + 'b'.repeat(24));
  const draftId = '00000000-0000-4000-8000-000000000000';
  const draft = tutorialDestinationUrl({ kind: 'draft', id: draftId }, url);
  expect(draft.href).toBe('https://games.example.test/games/kinetic/?draft=' + draftId);
  expect(() => tutorialDestinationUrl({ kind: 'room', id: 'javascript:alert(1)' }, url)).toThrow('Invalid');
});

it('returns to the current local draft without storing URL fragments', () => {
  const { assign } = tutorialSessionEnvironment();
  const id = '00000000-0000-4000-8000-000000000000';
  vi.stubGlobal('location', { href: `https://games.example.test/games/kinetic/?draft=${id}#invite=secret`, assign });
  const editor = tutorialEditor('local-' + id);
  expect(tutorialReturnTarget(editor)).toEqual({ kind: 'draft', id });
  leaveTutorial(editor, { kind: 'draft', id });
  expect(String(assign.mock.calls[0][0])).toBe(`https://games.example.test/games/kinetic/?draft=${id}`);
});

it('protects pending edits and live simulation before return navigation', () => {
  const { assign } = tutorialSessionEnvironment();
  const editor = tutorialEditor();
  const destination = { kind: 'room' as const, id: 'b'.repeat(24) };
  rememberSaveStatus(editor, 'waiting');
  expect(() => leaveTutorial(editor, destination)).toThrow('Wait for saved edits');
  rememberSaveStatus(editor, 'saved');
  editor.phase = 'running';
  expect(() => leaveTutorial(editor, destination)).toThrow('Wait for saved edits');
  expect(assign).not.toHaveBeenCalled();
});
