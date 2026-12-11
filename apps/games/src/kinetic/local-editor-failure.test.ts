import { describe, expect, it, vi } from 'vitest';
import { LocalDraftController } from './local-editor-controller.ts';
import type { LocalDraftStorage } from './local-draft-storage.ts';
import { part, setup } from './local-editor-test-fixtures.ts';

describe('Local project write recovery', () => {
  it('keeps the previous saved revision and an exportable attempt when a quota error aborts the write', async () => {
    const { db, draft, hooks } = await setup();
    const open = async () => ({
      read: db.read.bind(db),
      restore: db.restore.bind(db),
      create: db.create.bind(db),
      close: vi.fn<() => void>(),
      edit: vi.fn<LocalDraftStorage['edit']>().mockRejectedValue(new DOMException('No space', 'QuotaExceededError')),
    });
    const controller = new LocalDraftController(draft, open, hooks);
    controller.submit({ t: 'put', part });
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(await db.read(draft.id)).toEqual(draft);
    expect(controller.recovery?.design.parts).toEqual([part]);
    expect(hooks.status).toHaveBeenLastCalledWith('local-error');
    expect(hooks.apply).toHaveBeenLastCalledWith(draft);
    db.close();
  });

  it('does not submit invalid commands or recreate a removed project', async () => {
    const { db, draft, controller, hooks } = await setup();
    expect(controller.submit({ t: 'play' })).toBe(false);
    expect(hooks.status).not.toHaveBeenCalled();
    await db.remove(draft.id, draft.revision);
    controller.submit({ t: 'put', part });
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(await db.read(draft.id)).toBeUndefined();
    expect(controller.recovery?.design.parts).toEqual([part]);
    expect(hooks.status).toHaveBeenLastCalledWith('local-error');
    db.close();
  });

  it('retains an exportable attempt if capacity prevents an independent conflict copy', async () => {
    const { db, draft, hooks } = await setup();
    await db.edit(draft.id, 0, { t: 'put', part: { ...part, id: 'another-tab' } });
    const open = async () => ({
      read: db.read.bind(db),
      restore: db.restore.bind(db),
      edit: db.edit.bind(db),
      close: vi.fn<() => void>(),
      create: vi.fn<LocalDraftStorage['create']>().mockRejectedValue(Error('Local project limit reached')),
    });
    const controller = new LocalDraftController(draft, open, hooks);
    controller.submit({ t: 'put', part });
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(controller.recovery?.design.parts).toEqual([part]);
    expect(controller.blocked).toBe(true);
    expect(hooks.status).toHaveBeenLastCalledWith('local-conflict');
    expect(await db.list()).toHaveLength(1);
    expect(controller.draft.backup.design.parts[0].id).toBe('another-tab');
    expect(controller.submit({ t: 'delete', id: 'another-tab' })).toBe(false);
    controller.discardRecovery();
    expect(controller.blocked).toBe(false);
    db.close();
  });
});
