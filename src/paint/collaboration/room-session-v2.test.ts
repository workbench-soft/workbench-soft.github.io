import { describe, expect, it, vi } from 'vitest';
import { v2Document, v2Id } from './document-v2-fixture';
import { createRoomApi } from './room-api';
import { createRoomSession } from './room-session';
import { roomSessionFixture } from './room-session-fixture';
import type { RoomSessionOptions } from './room-session-types';

function fixture(options: Partial<RoomSessionOptions> = {}) {
  const doc = v2Document();
  return roomSessionFixture({
    doc,
    state: { documentVersion: 2, epoch: 1 },
    record: { documentVersion: 2, epoch: 1 },
    options: { ensureAssets: async () => {}, uploadAssets: async () => {}, ...options },
  });
}

describe('Epoch-bound authenticated room sessions', () => {
  it('counts a staging draft as unconfirmed without changing the captured server checkpoint', async () => {
    const f = fixture();
    await f.connect();
    const finish = f.session.trackDraft();
    expect(f.session.statusSource.getSnapshot()).toMatchObject({
      pendingOperations: 1,
      localReady: false,
      durable: false,
    });
    expect(f.session.checkpoint()).toEqual({ epoch: 1, revision: 1 });
    finish();
    finish();
    expect(f.session.statusSource.getSnapshot()).toMatchObject({
      pendingOperations: 0,
      localReady: true,
      durable: true,
    });
    await f.dispose();
  });

  it('refuses a pending generation before any session write or request without poisoning the original record', async () => {
    const f = fixture();
    await f.connect();
    await f.session.dispose();
    const record = f.session.record;
    record.pendingGeneration = {
      id: v2Id(90),
      expectedEpoch: 1,
      expectedRevision: 1,
      reason: 'checkpoint',
      document: record.document,
    };
    const request = vi.fn<typeof fetch>();
    const api = createRoomApi({ origin: record.origin, fetch: request });
    f.storage.save.mockClear();
    expect(() => createRoomSession({ api, storage: f.storage, record, doc: f.doc, state: f.state() })).toThrow(
      'generation',
    );
    expect(f.storage.save).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
    expect(record.rejected).toBeUndefined();
    await f.dispose();
  });

  it('does not let delayed generation or rejection callbacks rewrite a record after session disposal', async () => {
    const f = fixture();
    await f.connect();
    await f.session.dispose();
    const before = f.session.record;
    f.storage.save.mockClear();
    await f.session.generationChanged(2);
    await f.session.pause('commit');
    const change = vi.fn();
    await expect(f.session.preserveRejected(change)).rejects.toMatchObject({ code: 'access' });
    expect(change).not.toHaveBeenCalled();
    expect(f.storage.save).not.toHaveBeenCalled();
    expect(f.session.record).toEqual(before);
    await f.dispose();
  });
});
