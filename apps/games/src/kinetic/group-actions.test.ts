import { beforeEach, describe, expect, it, vi } from 'vitest';
import { performGroupAction } from './group-actions.ts';
import { duplicate, remove, rotate } from './actions.ts';
import { performPartAction } from './part-actions-ui.ts';
import { actionState } from './group-actions-test-support.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { selectionIds, selectOnly } from './selection-state.ts';
import type { EditorState } from './state.ts';
import { planGroupAction, type DuplicateParts } from '../shared/machine-group-actions.ts';
import { constructionBlocker } from '../shared/machine-construction-blocker.ts';

const mocks = vi.hoisted(() => ({
  tool: vi.fn<(s: EditorState, tool: string) => void>(),
  feedback: vi.fn<(target: string, message: string) => void>(),
}));
vi.mock('./inspector.ts', () => ({ setTool: mocks.tool }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: mocks.feedback }));
beforeEach(() => vi.clearAllMocks());

describe('Group Duplicate and Delete dispatch', () => {
  it('uses one durable group operation and keeps the original selection until acknowledgement', () => {
    const s = actionState();
    const before = structuredClone(s.design);
    duplicate(s);
    expect(s.send).toHaveBeenCalledOnce();
    const edit = vi.mocked(s.send).mock.calls[0][0] as DuplicateParts;
    expect(edit).toMatchObject({ t: 'duplicate-parts', bases: before.parts.slice(0, 2) });
    const copied = planGroupAction(before, s.level, edit).design!.parts.slice(before.parts.length);
    expect(constructionBlocker(before, copied)).toBeUndefined();
    expect(Math.hypot(edit.dx, edit.dy)).toBeGreaterThan(0);
    expect(mocks.tool).toHaveBeenCalledWith(s, 'select');
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(s.design).toEqual(before);
    remove(s);
    expect(s.send).toHaveBeenLastCalledWith({ t: 'delete-parts', bases: before.parts.slice(0, 2) });
    expect(selectionIds(s)).toEqual(['a', 'b']);
    rotate(s, 1);
    expect(s.send).toHaveBeenCalledTimes(2);
  });

  it('rechecks a previous UI callback against phase, selection and durable-storage readiness', () => {
    const s = actionState();
    s.phase = 'paused';
    performPartAction(s, 'duplicate');
    expect(s.send).not.toHaveBeenCalled();
    expect(mocks.feedback).toHaveBeenLastCalledWith('notice', expect.stringContaining('Reset'));
    s.phase = 'edit';
    rememberSaveStatus(s, 'saving');
    expect(performGroupAction(s, 'delete')).toBe(false);
    rememberSaveStatus(s, 'saved');
    s.selectedIds.add('missing');
    expect(performGroupAction(s, 'duplicate')).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
    expect(mocks.tool).toHaveBeenCalledOnce();
  });

  it('does not claim success for a refused send and retains existing single-part behavior', () => {
    const s = actionState();
    vi.mocked(s.send).mockReturnValue(false);
    expect(performGroupAction(s, 'duplicate')).toBe(false);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(mocks.feedback).not.toHaveBeenCalled();
    vi.mocked(s.send).mockReturnValue(true);
    selectOnly(s, 'a');
    duplicate(s);
    expect(vi.mocked(s.send).mock.calls.at(-1)?.[0]).toMatchObject({
      t: 'put',
      part: { kind: 'gearDrive', driveSpeed: 3 },
    });
    expect(selectionIds(s)).toHaveLength(1);
    expect(s.selected).not.toBe('a');
  });
});
