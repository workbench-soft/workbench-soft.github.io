import { afterEach, expect, it, vi } from 'vitest';
import { launchTutorial } from './tutorial-launch.ts';
import { readTutorialProgress } from './tutorial-browser-storage.ts';
import { tutorialEditor, tutorialSessionEnvironment } from './tutorial-session-fixture.ts';
import { createdTutorialRoom, tutorialForkRequest } from './tutorial-launch-fixture.ts';
import { tutorialAt, tutorialRoom, platform } from './tutorial-test-fixtures.ts';
import { loadTutorial } from './tutorial-storage.ts';
import { VIEW_KEY } from './view-preferences.ts';

afterEach(() => vi.unstubAllGlobals());

it('creates an isolated sandbox and preserves the saved source design, return address, language and view', async () => {
  const { local, assign } = tutorialSessionEnvironment(tutorialAt(3));
  const request = tutorialForkRequest();
  const editor = tutorialEditor();
  editor.design.parts = [platform];
  const before = structuredClone(editor.design);
  await launchTutorial(editor, 'ru');
  expect(editor.design).toEqual(before);
  expect(loadTutorial(local)).toMatchObject({
    room: createdTutorialRoom,
    language: 'ru',
    active: true,
    index: 0,
    returnTo: { kind: 'room', id: tutorialRoom },
  });
  expect(local.values.has(VIEW_KEY)).toBe(true);
  expect(String(assign.mock.calls[0][0])).toBe(
    `https://games.example.test/games/kinetic/?room=${createdTutorialRoom}#learn`,
  );
  expect(request).toHaveBeenCalledTimes(1);
  const sent = JSON.parse(String(request.mock.calls[0][1]?.body));
  expect(sent.design.parts.map((part: { id: string }) => part.id)).not.toContain(platform.id);
  expect(sent.level).toBe(-1);
});

it('retains the original return target when replaying a previous tutorial', async () => {
  tutorialSessionEnvironment();
  tutorialForkRequest();
  const returnTo = { kind: 'draft' as const, id: '00000000-0000-4000-8000-000000000000' };
  await launchTutorial(tutorialEditor(), 'en', tutorialAt(11, { returnTo }));
  expect(readTutorialProgress()?.returnTo).toEqual(returnTo);
});

it('hands off through tab storage on local quota failure, but stays put when both stores fail', async () => {
  const { local, tab, assign } = tutorialSessionEnvironment(tutorialAt(2));
  const request = tutorialForkRequest();
  local.setItem.mockImplementation(() => {
    throw Error('Local quota');
  });
  await launchTutorial(tutorialEditor(), 'ru');
  expect(readTutorialProgress()).toMatchObject({ room: createdTutorialRoom, language: 'ru' });
  expect(assign).toHaveBeenCalledTimes(1);
  assign.mockClear();
  tab.setItem.mockImplementation(() => {
    throw Error('Tab storage denied');
  });
  request.mockResolvedValueOnce(
    Response.json({
      room: 'd'.repeat(24),
      member: { participantId: '00000000-0000-4000-8000-000000000000', role: 'owner' },
    }),
  );
  await expect(launchTutorial(tutorialEditor(), 'en')).rejects.toThrow('Browser storage is unavailable');
  expect(assign).not.toHaveBeenCalled();
  expect(readTutorialProgress()).toMatchObject({ room: createdTutorialRoom, language: 'ru' });
});

it('keeps previous progress and location when creation fails', async () => {
  const original = tutorialAt(4);
  const { assign, local, tab } = tutorialSessionEnvironment(original);
  tutorialForkRequest().mockRejectedValueOnce(Error('Network failed'));
  await expect(launchTutorial(tutorialEditor(), 'en')).rejects.toThrow('Network failed');
  expect(assign).not.toHaveBeenCalled();
  expect(local.setItem).not.toHaveBeenCalled();
  expect(tab.setItem).not.toHaveBeenCalled();
  expect(readTutorialProgress()).toEqual(original);
});
