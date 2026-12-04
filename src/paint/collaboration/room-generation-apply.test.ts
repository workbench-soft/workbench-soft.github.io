import { describe, expect, it, vi } from 'vitest';
import { applyRoomGeneration } from './room-generation-apply';
import { roomGenerationActionFixture } from './room-generation-action-fixture';
import { SharedRoomFailure } from './room-api';
import { readDocumentV2 } from './document-v2-read';

describe('protected live generation replacement', () => {
  it('holds commands, drains the old session, saves the envelope before POST, and releases before attachment', async () => {
    const f = await roomGenerationActionFixture(),
      save = f.storage.save,
      request = f.api.room;
    f.storage.save = async (record) => {
      if (record.pendingGeneration) f.events.push('persist');
      await save(record);
    };
    f.api.room = async (...args) => {
      if (args[1] === '/generations' && args[2] === 'POST') {
        expect(f.records.get(f.record.id)?.pendingGeneration).toBeDefined();
        f.events.push('post');
      }
      return request(...args);
    };
    await applyRoomGeneration(f.options, f.basis, () => f.source, 'checkpoint');
    expect(f.events).toEqual(['hold', 'drain', 'persist', 'post', 'release', 'attach']);
    expect(f.attached[0].state?.epoch).toBe(2);
    expect(f.basis.source.hold).toHaveBeenCalledWith(false);
    f.close();
  });
  it('never submits after a failed drain and offers only an unsaved read-only candidate for export', async () => {
    const f = await roomGenerationActionFixture();
    vi.mocked(f.options.detach).mockImplementation(async () => {
      f.leave();
      throw new SharedRoomFailure('storage');
    });
    const before = structuredClone(f.records.get(f.record.id));
    await expect(applyRoomGeneration(f.options, f.basis, () => f.source, 'checkpoint')).rejects.toMatchObject({
      code: 'storage',
    });
    expect(f.calls).toEqual([]);
    expect(f.attached[0]).toMatchObject({ state: null, volatile: true, recovery: 'generation' });
    expect(readDocumentV2(f.attached[0].doc).epoch).toBe(2);
    expect(f.records.get(f.record.id)).toEqual(before);
    expect(f.release).toHaveBeenCalledOnce();
    f.close();
  });
  it('keeps a completed stale upscale candidate separate when the original advances before Apply', async () => {
    const f = await roomGenerationActionFixture();
    const changed = { ...f.record, revision: 2, confirmed: { ...f.record.confirmed!, revision: 2 } };
    await f.storage.save(changed);
    await expect(applyRoomGeneration(f.options, f.basis, () => f.source, 'resize')).rejects.toMatchObject({
      code: 'conflict',
    });
    expect(f.basis.source.hold).toHaveBeenCalledWith(true);
    expect(f.records.get(f.record.id)).toMatchObject({
      document: changed.document,
      revision: 2,
      pendingGeneration: { expectedRevision: 1, reason: 'resize', rejected: 'commit' },
    });
    expect(f.calls).toEqual([]);
    expect(f.attached).toEqual([]);
    f.close();
  });
  it('keeps the in-memory replacement exportable when saving the envelope fails after clean teardown', async () => {
    const f = await roomGenerationActionFixture(),
      save = f.storage.save;
    f.storage.save = async (record) => {
      if (record.pendingGeneration) throw new Error('Quota exceeded');
      return save(record);
    };
    await expect(applyRoomGeneration(f.options, f.basis, () => f.source, 'resize')).rejects.toMatchObject({
      code: 'storage',
    });
    expect(f.calls).toEqual([]);
    expect(f.records.get(f.record.id)?.pendingGeneration).toBeUndefined();
    expect(f.attached[0]).toMatchObject({ state: null, volatile: true, recovery: 'generation' });
    expect(f.attached[0].stageAsset).toBeUndefined();
    expect(f.attached[0].uploadAssets).toBeUndefined();
    f.close();
  });
  it('does not submit a completed replacement after an ordinary leave during preparation', async () => {
    const f = await roomGenerationActionFixture();
    await expect(
      applyRoomGeneration(
        f.options,
        f.basis,
        () => {
          f.leave();
          return f.source;
        },
        'resize',
      ),
    ).rejects.toMatchObject({ code: 'operation' });
    expect(f.calls).toEqual([]);
    expect(f.records.get(f.record.id)?.pendingGeneration).toMatchObject({ reason: 'resize', expectedRevision: 1 });
    expect(f.options.detach).not.toHaveBeenCalled();
    f.close();
  });
});
