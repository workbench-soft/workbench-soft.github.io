import { describe, expect, it, vi } from 'vitest';
import { roomGenerationFixture } from './room-generation-service-fixture';
import { coordinatorFixture } from './room-coordinator-fixture';
import { createCoordinatorActive } from './room-coordinator-active';
import { createRoomControlsState } from './room-controls-state';
import { recoverUnsavedRoomGeneration } from './room-generation-recover';
import { getEditorStatus } from './editor-status';

describe('controlled shared attachment teardown', () => {
  it('labels an in-memory replacement as unsaved, exposes only export, and never writes it over the original', async () => {
    const f = await roomGenerationFixture(),
      control = coordinatorFixture(),
      editor = control.editor();
    const before = structuredClone(f.records.get(f.record.id));
    const save = vi.spyOn(f.storage, 'save');
    const previousSaves = save.mock.calls.length;
    const prepared = await recoverUnsavedRoomGeneration({ ...f, record: { ...f.record, name: 'x'.repeat(120) } });
    const state = createRoomControlsState();
    const runtime = createCoordinatorActive({
      target: editor.target,
      api: f.api,
      storage: f.storage,
      state,
      assertLive: () => {},
      alive: () => true,
      retainLeases: () => false,
      releaseExcept: async () => {},
    });
    await runtime.attach(prepared);
    const status = getEditorStatus(editor.target).getSnapshot()!;
    expect(status).toMatchObject({ role: 'viewer', localReady: false, durable: false, error: 'storage' });
    expect(status.projectName.length).toBe(120);
    expect(status.projectName).toContain('(unsaved replacement)');
    expect(editor.commands().access('brush').allowed).toBe(false);
    expect(state.getSnapshot()).toMatchObject({ error: 'storage', canReadGenerations: false });
    expect(f.calls).toEqual([]);
    await runtime.dispose();
    expect(save.mock.calls.length).toBe(previousSaves);
    expect(f.records.get(f.record.id)).toEqual(before);
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('reports failed final persistence after restoring the local editor and keeps transition leases held', async () => {
    const f = await roomGenerationFixture(),
      control = coordinatorFixture(),
      editor = control.editor();
    const state = createRoomControlsState(),
      releaseExcept = vi.fn(async () => {});
    const runtime = createCoordinatorActive({
      target: editor.target,
      api: f.api,
      storage: f.storage,
      state,
      assertLive: () => {},
      alive: () => true,
      retainLeases: () => true,
      releaseExcept,
    });
    await runtime.attach(f.prepared);
    const active = runtime.get()!;
    const save = f.storage.save;
    f.storage.save = async (record) => {
      if (record.active === false) throw new Error('Disk unavailable');
      return save(record);
    };
    releaseExcept.mockClear();
    await expect(runtime.detach(active)).rejects.toMatchObject({ code: 'storage' });
    expect(active.failure).toMatchObject({ code: 'storage' });
    expect(editor.detach).toHaveBeenCalledOnce();
    expect(runtime.get()).toBeNull();
    expect(state.getSnapshot().mode).toBe('local');
    expect(releaseExcept).not.toHaveBeenCalled();
    f.doc.destroy();
  });
});
