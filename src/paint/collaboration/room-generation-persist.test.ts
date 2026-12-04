import { describe, expect, it } from 'vitest';
import { roomGenerationFixture } from './room-generation-service-fixture';
import { persistRoomGeneration, submitRoomGeneration } from './room-project';

describe('generation candidate preservation', () => {
  it('preserves a completed candidate when the original advances during asynchronous capture', async () => {
    const f = await roomGenerationFixture();
    const advanced = { ...f.record, revision: 2, confirmed: { ...f.record.confirmed!, revision: 2 } };
    await f.storage.save(advanced);
    const saved = await persistRoomGeneration(f);
    expect(saved.pendingGeneration).toMatchObject({ ...f.draft, rejected: 'commit' });
    expect(saved.document).toEqual(advanced.document);
    expect(saved.revision).toBe(2);
    await expect(submitRoomGeneration({ ...f, record: saved })).rejects.toMatchObject({ code: 'conflict' });
    expect(f.calls).toHaveLength(0);
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('does not overwrite another pending candidate and treats an identical persistence retry as idempotent', async () => {
    const f = await roomGenerationFixture();
    const first = await persistRoomGeneration(f);
    expect(await persistRoomGeneration(f)).toEqual(first);
    await expect(persistRoomGeneration({ ...f, draft: { ...f.draft, id: crypto.randomUUID() } })).rejects.toMatchObject(
      { code: 'generation' },
    );
    expect(f.records.get(first.id)).toEqual(first);
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('retains a forbidden candidate and invalidates cached editing after fresh authorization rejects the credential', async () => {
    const f = await roomGenerationFixture();
    const record = await persistRoomGeneration(f);
    f.flags.denied = true;
    await expect(submitRoomGeneration({ ...f, record })).rejects.toMatchObject({ code: 'access' });
    expect(f.records.get(record.id)).toMatchObject({
      document: record.document,
      rejected: 'access',
      pendingGeneration: { ...f.draft, rejected: 'access' },
    });
    const count = f.calls.length;
    await expect(submitRoomGeneration({ ...f, record })).rejects.toMatchObject({ code: 'access' });
    expect(f.calls).toHaveLength(count);
    f.prepared.dispose();
    f.doc.destroy();
  });
});
