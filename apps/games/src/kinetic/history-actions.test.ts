import { beforeEach, describe, expect, it, vi } from 'vitest';
import { performHistoryAction } from './history-ui.ts';
import { applyHistoryView } from './history-state.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import type { EditorState } from './state.ts';

const mocks = vi.hoisted(() => ({
  setTool: vi.fn<(s: EditorState, tool: string) => void>(),
  feedback: vi.fn<(target: string, message: string) => void>(),
}));
vi.mock('./inspector.ts', () => ({ setTool: mocks.setTool }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: mocks.feedback }));
const actorId = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const id = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';

function state() {
  const s = {
    connected: true,
    phase: 'edit',
    member: { participantId: actorId, role: 'editor' },
    revision: { rev: 7, editProtocol: 1, editCapabilities: ['undo-redo'] },
    send: vi.fn<(value: object) => boolean>(() => true),
  } as unknown as EditorState;
  rememberSaveStatus(s, 'saved');
  applyHistoryView(s, { actorId, undoCount: 1, redoCount: 0, undo: { id, label: 'Move gear', canApply: true } });
  return s;
}

beforeEach(() => vi.clearAllMocks());

describe('History action dispatch', () => {
  it('cancels placement/gestures through Select only after authorization and submits the original target ID', () => {
    const s = state();
    expect(performHistoryAction(s, 'undo')).toBe(true);
    expect(mocks.setTool).toHaveBeenCalledWith(s, 'select');
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'history-undo', id });
  });

  it('leaves the active gesture alone when pending, paused or the chosen direction is empty', () => {
    const s = state();
    rememberSaveStatus(s, 'saving');
    expect(performHistoryAction(s, 'undo')).toBe(false);
    rememberSaveStatus(s, 'saved');
    s.phase = 'paused';
    expect(performHistoryAction(s, 'undo')).toBe(false);
    s.phase = 'edit';
    expect(performHistoryAction(s, 'redo')).toBe(false);
    expect(mocks.setTool).not.toHaveBeenCalled();
    expect(s.send).not.toHaveBeenCalled();
    expect(mocks.feedback).toHaveBeenLastCalledWith('notice', expect.stringContaining('Nothing to redo'));
  });

  it('rechecks changed peer guards and reports send refusal instead of claiming a local undo', () => {
    const s = state();
    applyHistoryView(s, {
      actorId,
      undoCount: 1,
      redoCount: 0,
      undo: { id, label: 'Move gear', canApply: false, reason: 'changed' },
    });
    expect(performHistoryAction(s, 'undo')).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
    applyHistoryView(s, { actorId, undoCount: 0, redoCount: 1, redo: { id, label: 'Move gear', canApply: true } });
    vi.mocked(s.send).mockReturnValue(false);
    expect(performHistoryAction(s, 'redo')).toBe(false);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'history-redo', id });
  });

  it('refuses an old button callback after its displayed target changes, while keyboard uses the current head', () => {
    const s = state();
    applyHistoryView(s, {
      actorId,
      undoCount: 2,
      redoCount: 0,
      undo: { id: actorId, label: 'Add gear', canApply: true },
    });
    expect(performHistoryAction(s, 'undo', id)).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
    expect(mocks.setTool).not.toHaveBeenCalled();
    expect(mocks.feedback).toHaveBeenLastCalledWith('notice', expect.stringContaining('history changed'));
    expect(performHistoryAction(s, 'undo')).toBe(true);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'history-undo', id: actorId });
  });
});
