import { describe, expect, it, vi } from 'vitest';
import { performGroupAction } from './group-actions.ts';
import { localGroupSetup } from './local-group-test-support.ts';
import { applyLocalDraft } from './local-editor-state.ts';
import { selectionIds } from './selection-state.ts';
import { partActionModel } from './part-action-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { isDuplicateParts } from '../shared/machine-group-actions.ts';

vi.mock('./inspector.ts', () => ({ setTool: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

describe('Saved local group actions', () => {
  it('selects copies only after the transaction and asynchronous design application finish', async () => {
    const { s, db, draft, controller, hooks } = await localGroupSetup();
    let release!: () => void;
    const applied = new Promise<void>((resolve) => {
      release = resolve;
    });
    hooks.apply.mockImplementationOnce(async (value) => {
      applyLocalDraft(s, value);
      await applied;
    });
    expect(performGroupAction(s, 'duplicate')).toBe(true);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(s.design).toEqual(draft.backup.design);
    expect(hooks.apply).not.toHaveBeenCalled();
    expect(partActionModel(s, readSaveStatus(s)).canDuplicate).toBe(false);
    expect(performGroupAction(s, 'delete')).toBe(false);
    await vi.waitFor(() => expect(hooks.apply).toHaveBeenCalledOnce());
    expect((await db.read(draft.id))?.revision).toBe(1);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(hooks.committed).not.toHaveBeenCalled();
    release();
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    const command = vi.mocked(s.send).mock.calls[0][0];
    expect(isDuplicateParts(command)).toBe(true);
    if (!isDuplicateParts(command)) throw new Error('Expected a group duplicate');
    expect(selectionIds(s)).toEqual(command.ids);
    expect(s.design.parts.find((part) => part.id === command.ids[0])?.driveSpeed).toBe(3);
    expect(s.design.links[1]).toMatchObject({ from: command.ids[0], to: command.ids[1], type: 'gear', length: 56 });
    expect(s.design.links[1].id).not.toBe('mesh');
    expect((await db.history(draft.id)).map((entry) => entry.revision)).toEqual([0]);
    expect(performGroupAction(s, 'delete')).toBe(true);
    expect(selectionIds(s)).toEqual(command.ids);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(selectionIds(s)).toEqual([]);
    expect(s.design).toEqual(draft.backup.design);
    expect((await db.read(draft.id))?.revision).toBe(2);
    expect((await db.history(draft.id)).map((entry) => entry.revision)).toEqual([1, 0]);
    db.close();
  });

  it('retains original selection when a newer project revision causes conflict recovery', async () => {
    const { s, db, draft, controller, hooks } = await localGroupSetup();
    await db.rename(draft.id, 0, 'Newer tab');
    expect(performGroupAction(s, 'duplicate')).toBe(true);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(hooks.status).toHaveBeenLastCalledWith('local-conflict-saved');
    expect(hooks.committed).not.toHaveBeenCalled();
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(s.design).toEqual(draft.backup.design);
    expect((await db.read(draft.id))?.revision).toBe(1);
    const recovered = (await db.list()).find((entry) => entry.id !== draft.id);
    expect(recovered?.backup.design.parts).toHaveLength(5);
    expect(partActionModel(s, readSaveStatus(s)).canDuplicate).toBe(true);
    db.close();
  });
});
