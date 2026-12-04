import { expect, it, vi } from 'vitest';
import { localRunSaver } from './local-run-save.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { setLocalController } from './local-edit-session.ts';
import type { EditorState } from './state.ts';
import type { LocalDraftController } from './local-editor-controller.ts';
import type { LocalRun } from './local-run.ts';

vi.mock('./save-status-ui.ts', () => ({ showSaveStatus: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

it('labels only the newest committed checkpoint saved and preserves an in-flight edit status', async () => {
  const s = {} as EditorState;
  const run = { pause: vi.fn<() => void>() } as unknown as LocalRun;
  const pending: (() => void)[] = [];
  const persistence = { save: () => new Promise<void>((resolve) => pending.push(resolve)) };
  const controller = { blocked: false } as LocalDraftController;
  setLocalController(s, controller);
  const save = localRunSaver(s, persistence, () => run, vi.fn<() => void>());
  const first = save();
  const second = save();
  vi.mocked(showSaveStatus).mockClear();
  pending[0]();
  await first;
  expect(showSaveStatus).not.toHaveBeenCalled();
  pending[1]();
  await second;
  expect(showSaveStatus).toHaveBeenCalledWith(s, 'local-saved');
  const third = save();
  Object.assign(controller, { blocked: true });
  vi.mocked(showSaveStatus).mockClear();
  pending[2]();
  await third;
  expect(showSaveStatus).not.toHaveBeenCalled();
});
