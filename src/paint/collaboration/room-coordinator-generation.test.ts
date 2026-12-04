import { describe, expect, it, vi } from 'vitest';
import { createSharedRoomCoordinator } from './room-coordinator';
import { coordinatorFixture } from './room-coordinator-fixture';
import { roomGenerationFixture } from './room-generation-service-fixture';
import { persistRoomGeneration } from './room-generation-persist';
import { getPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { encodeRoomBytes } from './room-bytes';

describe('coordinator generation recovery lifecycle', () => {
  it('locks both record IDs until explicit current-generation preparation has saved and attached the new record', async () => {
    const f = await roomGenerationFixture(),
      control = coordinatorFixture(),
      editor = control.editor();
    const old = { ...f.record, rejected: 'commit' as const, latestEpoch: 2 };
    await f.storage.save(old);
    f.changeState((state) => ({ ...state, epoch: 2, revision: 2, update: encodeRoomBytes(f.draft.document) }));
    const save = f.storage.save;
    let preparedNewRecord = false;
    f.storage.save = vi.fn(async (record) => {
      if (record.id !== old.id && !preparedNewRecord) {
        preparedNewRecord = true;
        expect(control.held.has('paint:shared-room:' + old.id)).toBe(true);
        expect(control.held.has('paint:shared-room:' + record.id)).toBe(true);
      }
      await save(record);
    });
    const room = await createSharedRoomCoordinator({
      target: editor.target,
      api: f.api,
      storage: f.storage,
      locks: control.locks,
    });
    await room.port.openCurrent!(old.id);
    expect(preparedNewRecord).toBe(true);
    expect(room.port.getSnapshot()).toMatchObject({ mode: 'shared', documentVersion: 2, epoch: 2 });
    const current = [...f.records.values()].find((record) => record.id !== old.id)!;
    expect(current.pending).toEqual([]);
    expect(f.records.get(old.id)).toEqual(old);
    expect(control.held).toEqual(new Set(['paint:shared-room:' + current.id]));
    expect(getPaintPort(editor.target, 'shared-room-replacement')).toBeDefined();
    await room.dispose();
    expect(control.held.size).toBe(0);
    expect(getPaintPort(editor.target, 'shared-room-replacement')).toBeUndefined();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('opens a saved replacement read-only without service calls or overwriting the original on leave', async () => {
    const f = await roomGenerationFixture(),
      control = coordinatorFixture(),
      editor = control.editor();
    const saved = await persistRoomGeneration(f),
      count = f.calls.length;
    const room = await createSharedRoomCoordinator({
      target: editor.target,
      api: f.api,
      storage: f.storage,
      locks: control.locks,
    });
    expect(await room.port.recoveries!()).toEqual([
      expect.objectContaining({ id: saved.id, generationDraft: { reason: 'checkpoint', retryable: true } }),
    ]);
    await expect(room.port.resume!(saved.id)).rejects.toMatchObject({ code: 'generation' });
    await room.port.recoverGenerationDraft!(saved.id);
    expect(room.port.getSnapshot()).toMatchObject({ mode: 'shared', role: 'viewer', epoch: 2, canCheckpoint: false });
    expect(editor.commands().access('brush').allowed).toBe(false);
    expect(f.calls).toHaveLength(count);
    await room.dispose();
    expect(f.records.get(saved.id)).toEqual(saved);
    expect(control.held.size).toBe(0);
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('retries only the saved envelope and attaches the confirmed generation after success', async () => {
    const f = await roomGenerationFixture(),
      control = coordinatorFixture(),
      editor = control.editor();
    const saved = await persistRoomGeneration(f);
    const room = await createSharedRoomCoordinator({
      target: editor.target,
      api: f.api,
      storage: f.storage,
      locks: control.locks,
    });
    await room.port.retryGeneration!(saved.id);
    expect(room.port.getSnapshot()).toMatchObject({ mode: 'shared', documentVersion: 2, epoch: 2 });
    const posts = f.calls.filter((call) => call.path === '/generations' && call.method === 'POST');
    expect(posts).toHaveLength(1);
    expect(posts[0].value).toMatchObject({ id: f.draft.id, expectedEpoch: 1, expectedRevision: 1 });
    expect(f.records.get(saved.id)?.pendingGeneration).toBeUndefined();
    await room.dispose();
    expect(control.held.size).toBe(0);
    f.prepared.dispose();
    f.doc.destroy();
  });
});
