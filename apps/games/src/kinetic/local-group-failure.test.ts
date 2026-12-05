import { describe, expect, it, vi } from 'vitest';
import { performGroupAction } from './group-actions.ts';
import { localGroupSetup } from './local-group-test-support.ts';
import { selectionIds } from './selection-state.ts';
import { settleLocalGroupCopies } from './local-group-result.ts';
import { copyCommand } from './group-actions-test-support.ts';
import { partActionModel } from './part-action-model.ts';
import { readSaveStatus } from './save-status-state.ts';

vi.mock('./inspector.ts', () => ({ setTool: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

describe('Failed local group commits', () => {
  it('keeps saved parts and selection when storage rejects the whole group write', async () => {
    const { s, db, draft, controller, hooks } = await localGroupSetup(true);
    expect(performGroupAction(s, 'duplicate')).toBe(true);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(hooks.committed).not.toHaveBeenCalled();
    expect(hooks.status).toHaveBeenLastCalledWith('local-error');
    expect(await db.read(draft.id)).toEqual(draft);
    expect(await db.history(draft.id)).toEqual([]);
    expect(s.design).toEqual(draft.backup.design);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(controller.recovery?.design.parts).toHaveLength(5);
    expect(partActionModel(s, readSaveStatus(s)).canDelete).toBe(false);
    expect(performGroupAction(s, 'delete')).toBe(false);
    expect(settleLocalGroupCopies(s, controller.draft, copyCommand())).toBe(false);
    db.close();
  });

  it('never reports the successful commit hook when the saved design fails to apply', async () => {
    const { s, db, draft, controller, hooks } = await localGroupSetup();
    hooks.apply.mockRejectedValueOnce(Error('Simulation reset failed'));
    expect(performGroupAction(s, 'duplicate')).toBe(true);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect((await db.read(draft.id))?.revision).toBe(1);
    expect(hooks.committed).not.toHaveBeenCalled();
    expect(hooks.notice).toHaveBeenCalledWith(expect.stringContaining('could not be displayed'));
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(s.design).toEqual(draft.backup.design);
    expect(settleLocalGroupCopies(s, controller.draft, copyCommand())).toBe(false);
    db.close();
  });
});
