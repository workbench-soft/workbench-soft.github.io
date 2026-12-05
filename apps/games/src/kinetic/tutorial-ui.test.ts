import type { VNode } from 'preact';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mountTutorial } from './tutorial-ui.ts';
import { updateTutorial } from './tutorial-bridge.ts';
import type { TutorialSession } from './tutorial-session.ts';
import { tutorialAt } from './tutorial-test-fixtures.ts';
import { tutorialUiEnvironment } from './tutorial-ui-test-support.ts';

const calls = vi.hoisted(() => ({
  render: vi.fn<(node: VNode<{ session: TutorialSession }> | null, root: unknown) => void>(),
  camera: vi.fn<(session: TutorialSession, fresh: boolean) => { update: () => void; dispose: () => void }>(),
  update: vi.fn<() => void>(),
  dispose: vi.fn<() => void>(),
}));
vi.mock('preact', async (original) => ({ ...(await original<typeof import('preact')>()), render: calls.render }));
vi.mock('../components/kinetic/TutorialApp.tsx', () => ({ TutorialApp: () => null }));
vi.mock('./tutorial-camera.ts', () => ({ bindTutorialCamera: calls.camera }));
vi.mock('./tutorial-target.ts', () => ({ clearTutorialTarget: () => {} }));

beforeEach(() => {
  calls.render.mockClear();
  calls.update.mockClear();
  calls.dispose.mockClear();
  calls.camera.mockReset().mockImplementation(() => ({ update: calls.update, dispose: calls.dispose }));
});
afterEach(() => vi.unstubAllGlobals());

function displayed() {
  const node = calls.render.mock.calls.at(-1)?.[0];
  if (!node) throw Error('Expected a rendered tutorial session.');
  return node.props.session;
}

it.each([tutorialAt(4), tutorialAt(0, { active: false })])(
  'refreshes saved same-room progress on Help without replacing it with an older session: %j',
  (latest) => {
    const page = tutorialUiEnvironment(tutorialAt(0));
    const ui = mountTutorial(page.editor, false);
    page.write(latest);
    page.editor.placement = 'beam';
    ui.open();
    expect(displayed().record).toEqual(latest);
    updateTutorial(page.editor);
    expect(page.stored()).toEqual(latest);
    expect(displayed().active).toBe(latest.active);
  },
);

it('does not resurrect removed progress when Help is reopened', () => {
  const page = tutorialUiEnvironment(tutorialAt(0));
  const ui = mountTutorial(page.editor, false);
  page.write();
  ui.open();
  expect(displayed().record).toBeUndefined();
  page.editor.placement = 'beam';
  updateTutorial(page.editor);
  expect(page.stored()).toBeUndefined();
});

it('reconciles a restored history document before observations and never repeats fresh camera fitting', () => {
  const page = tutorialUiEnvironment(tutorialAt(0));
  mountTutorial(page.editor, true);
  page.transition('pagehide', true);
  expect(calls.dispose).toHaveBeenCalled();
  const latest = tutorialAt(6);
  page.write(latest);
  page.editor.placement = 'beam';
  const renders = calls.render.mock.calls.length;
  updateTutorial(page.editor);
  expect(page.stored()).toEqual(latest);
  expect(calls.render).toHaveBeenCalledTimes(renders);
  page.transition('pageshow', true);
  expect(displayed().record).toEqual(latest);
  expect(calls.camera.mock.calls.filter(([, fresh]) => fresh)).toHaveLength(1);
  page.editor.phase = 'paused';
  updateTutorial(page.editor);
  expect(page.stored()).toMatchObject({ index: 6, achieved: true });
});
