import { describe, expect, it, vi } from 'vitest';
import { roomGenerationFixture } from './room-generation-service-fixture';
import {
  persistRoomGeneration,
  submitRoomGeneration,
  loadSharedRoom,
  recoverRoomGenerationDraft,
  discardRoomGenerationDraft,
} from './room-project';
import { readDocumentV2 } from './document-v2-read';

describe('durable shared generation submission', () => {
  it('persists a complete candidate before any request and swaps only after a verified authoritative state', async () => {
    const f = await roomGenerationFixture();
    const record = await persistRoomGeneration(f);
    expect(f.calls).toHaveLength(0);
    expect(record.document).toEqual(f.record.document);
    expect(record.confirmed).toEqual(f.record.confirmed);
    expect(record.pendingGeneration).toEqual(f.draft);
    await expect(loadSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'generation' });
    expect(f.calls).toHaveLength(0);
    const ready = await submitRoomGeneration({ ...f, record });
    expect(ready.record).toMatchObject({ epoch: 2, revision: 2, pending: [] });
    expect(ready.record.pendingGeneration).toBeUndefined();
    expect(ready.record.confirmed?.document).toEqual(ready.record.document);
    expect(readDocumentV2(ready.doc).epoch).toBe(2);
    ready.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('reuses exact receipt bytes after a lost ACK and avoids reuploading assets to an already accepted epoch', async () => {
    const f = await roomGenerationFixture();
    const record = await persistRoomGeneration(f);
    f.flags.failAfterAccept = true;
    await expect(submitRoomGeneration({ ...f, record })).rejects.toMatchObject({ code: 'network' });
    expect(f.records.get(record.id)).toEqual(record);
    expect(f.state().epoch).toBe(2);
    const before = f.requests.length;
    const ready = await submitRoomGeneration({ ...f, record });
    const commits = f.calls.filter((call) => call.method === 'POST');
    expect(commits).toHaveLength(2);
    expect(commits[1].value).toEqual(commits[0].value);
    expect(f.requests.slice(before).filter((request) => request.method === 'PUT')).toHaveLength(0);
    expect(ready.record.epoch).toBe(2);
    ready.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('retains the original plus candidate when the final state fetch is interrupted after a durable ACK', async () => {
    const f = await roomGenerationFixture();
    const record = await persistRoomGeneration(f);
    f.flags.failState = true;
    await expect(submitRoomGeneration({ ...f, record })).rejects.toMatchObject({ code: 'network' });
    expect(f.records.get(record.id)).toEqual(record);
    const ready = await submitRoomGeneration({ ...f, record });
    expect(ready.record.pendingGeneration).toBeUndefined();
    ready.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('preserves a rejected generation for cache-only export and requires explicit discard before ordinary resume', async () => {
    const f = await roomGenerationFixture();
    const record = await persistRoomGeneration(f);
    f.flags.conflict = true;
    await expect(submitRoomGeneration({ ...f, record })).rejects.toMatchObject({ code: 'operation' });
    const saved = f.records.get(record.id)!;
    expect(saved).toMatchObject({
      document: record.document,
      confirmed: record.confirmed,
      pendingGeneration: { ...f.draft, rejected: 'commit' },
    });
    expect(saved.rejected).toBeUndefined();
    const requests = f.calls.length,
      writes = vi.mocked(f.storage.save).mock.calls.length;
    await expect(submitRoomGeneration({ ...f, record: saved })).rejects.toMatchObject({ code: 'conflict' });
    const recovery = await recoverRoomGenerationDraft({ ...f, record: saved });
    expect(recovery.recovery).toBe('generation');
    expect(recovery.state).toBeNull();
    expect(readDocumentV2(recovery.doc).epoch).toBe(2);
    expect(recovery.record.document).toEqual(record.document);
    expect(f.calls).toHaveLength(requests);
    expect(vi.mocked(f.storage.save).mock.calls.length).toBe(writes);
    const original = await discardRoomGenerationDraft({ ...f, record: saved });
    expect(original.pendingGeneration).toBeUndefined();
    expect(original.document).toEqual(record.document);
    recovery.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
});
