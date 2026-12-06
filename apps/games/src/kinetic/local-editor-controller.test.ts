import { describe, expect, it, vi } from 'vitest';
import { openLocalDrafts } from './local-draft-storage.ts';
import { backup, part, setup } from './local-editor-test-fixtures.ts';

describe('Independent local edit controller', () => {
  it('only displays a changed design after the IndexedDB transaction commits', async () => {
    const { db, draft, controller, hooks } = await setup();
    expect(controller.submit({ t: 'put', part })).toBe(true);
    expect(controller.busy).toBe(true);
    expect(hooks.apply).not.toHaveBeenCalled();
    expect(controller.submit({ t: 'delete', id: part.id })).toBe(false);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect((await db.read(draft.id))?.backup.design.parts).toEqual([part]);
    expect(hooks.apply).toHaveBeenCalledWith(expect.objectContaining({ revision: 1 }));
    expect(hooks.status).toHaveBeenLastCalledWith('local-saved');
    db.close();
  });

  it('saves a conflict as a separate durable project while adopting the newer canonical revision', async () => {
    const { db, draft, controller, hooks, factory } = await setup();
    await db.edit(draft.id, 0, { t: 'put', part: { ...part, id: 'another-tab' } });
    controller.submit({ t: 'put', part });
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(controller.draft.backup.design.parts[0].id).toBe('another-tab');
    expect(controller.recovery).toBeUndefined();
    expect(controller.blocked).toBe(false);
    expect(hooks.status).toHaveBeenLastCalledWith('local-conflict-saved');
    db.close();
    const reopened = await openLocalDrafts(factory);
    const recovered = (await reopened.list()).find((item) => item.id !== draft.id);
    expect(recovered?.backup.name).toBe('Local test recovered');
    expect(recovered?.backup.design.parts).toEqual([part]);
    expect((await reopened.read(draft.id))?.backup.design.parts[0].id).toBe('another-tab');
    reopened.close();
  });

  it('refreshes external renames without replacing a pending recovery draft', async () => {
    const { db, draft, controller, hooks } = await setup();
    await db.rename(draft.id, 0, 'Renamed elsewhere');
    await controller.refresh();
    expect(controller.draft.backup.name).toBe('Renamed elsewhere');
    expect(hooks.apply).toHaveBeenCalledOnce();
    await controller.refresh();
    expect(hooks.apply).toHaveBeenCalledOnce();
    controller.recovery = backup();
    await db.rename(draft.id, 1, 'Later rename');
    await controller.refresh();
    expect(controller.draft.backup.name).toBe('Renamed elsewhere');
    db.close();
  });
});
