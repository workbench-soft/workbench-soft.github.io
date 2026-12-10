import { expect, it, vi } from 'vitest';
import { part, setup } from './local-editor-test-fixtures.ts';

async function deletePart() {
  const { db, draft, controller, hooks } = await setup();
  expect(controller.submit({ t: 'put', part })).toBe(true);
  await vi.waitFor(() => expect(controller.busy).toBe(false));
  const before = controller.draft;
  expect(controller.submit({ t: 'delete-parts', bases: [part] })).toBe(true);
  await vi.waitFor(() => expect(controller.busy).toBe(false));
  expect(controller.draft.backup.design.parts).toEqual([]);
  const id = controller.deletionUndoId;
  expect(id).toBeTruthy();
  return { db, draft, controller, hooks, before, id: id! };
}

it('restores the exact saved revision and consumes the undo only once', async () => {
  const { db, draft, controller, before, id, hooks } = await deletePart();
  try {
    expect(controller.undoDeletion('stale')).toBe(false);
    expect(controller.undoDeletion(id)).toBe(true);
    expect(controller.undoDeletion(id)).toBe(false);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(await db.read(draft.id)).toMatchObject({
      revision: before.revision + 2,
      backup: { design: before.backup.design },
    });
    expect(controller.deletionUndoId).toBeUndefined();
    expect(hooks.status).toHaveBeenLastCalledWith('local-saved');
  } finally {
    db.close();
  }
});

it('keeps a newer saved revision from another tab when Undo races with that edit', async () => {
  const { db, draft, controller, id, hooks } = await deletePart();
  try {
    const otherPart = { ...part, id: 'another-tab' };
    await db.edit(draft.id, controller.draft.revision, { t: 'put', part: otherPart });
    expect(controller.undoDeletion(id)).toBe(true);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(controller.draft.backup.design.parts).toEqual([otherPart]);
    expect(controller.deletionUndoId).toBeUndefined();
    expect(hooks.notice).toHaveBeenLastCalledWith(expect.stringContaining('could not be undone'));
  } finally {
    db.close();
  }
});
