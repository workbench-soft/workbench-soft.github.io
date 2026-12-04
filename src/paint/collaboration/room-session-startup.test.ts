import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { inkId, sharedFixtureDocument } from './editor-connection-fixture';
import { encodeRoomBytes } from './room-bytes';
import { deferred, memberId, roomSessionFixture, unknownId } from './room-session-fixture';
import { createSharedMetadata } from './shared-metadata';

const fixtures: ReturnType<typeof roomSessionFixture>[] = [];
const fixture = (settings?: Parameters<typeof roomSessionFixture>[0]) => {
  const value = roomSessionFixture(settings);
  fixtures.push(value);
  return value;
};
afterEach(async () => {
  for (const value of fixtures.splice(0)) await value.dispose();
  vi.useRealTimers();
});

describe('authenticated room reconnect and recovery', () => {
  it('starts rejected records and viewer outboxes in recovery-only mode without network requests', async () => {
    const rejected = fixture({ record: { rejected: 'commit' } });
    await expect(rejected.session.ready).rejects.toThrow('access');
    expect(rejected.request).not.toHaveBeenCalled();
    const doc = sharedFixtureDocument();
    const initial = encodeRoomBytes(Y.encodeStateAsUpdate(doc));
    const vector = Y.encodeStateVector(doc);
    createSharedMetadata(doc).update(inkId, { name: 'Pending editor change' });
    const viewer = fixture({
      doc,
      state: { update: initial, member: { id: memberId, role: 'viewer', expiresAt: Date.now() + 3_600_000 } },
      record: { pending: [{ id: unknownId, update: Y.encodeStateAsUpdate(doc, vector) }] },
    });
    await expect(viewer.session.ready).rejects.toThrow('access');
    expect(viewer.saves.at(-1)!.rejected).toBe('access');
    expect(viewer.request).not.toHaveBeenCalled();
    expect(viewer.session.record.pending).toHaveLength(1);
  });

  it('disposes safely before local storage or HTTP preparation finishes', async () => {
    const f = fixture();
    const saved = deferred();
    f.storage.save.mockImplementationOnce(async (record) => {
      await saved.promise;
      f.saves.push(structuredClone(record));
    });
    const disposed = f.session.dispose();
    createSharedMetadata(f.doc).update(inkId, { name: 'Caller owns the document' });
    saved.resolve();
    await Promise.all([f.session.ready, disposed]);
    expect(f.request).not.toHaveBeenCalled();
    expect(f.session.record.pending).toEqual([]);
    const later = fixture();
    const response = deferred<Response>();
    later.request.mockImplementationOnce(() => response.promise);
    await later.session.ready;
    await vi.waitFor(() => expect(later.request).toHaveBeenCalledOnce());
    await later.session.dispose();
    response.resolve(Response.json(later.state()));
    await vi.waitFor(() => expect(later.session.statusSource.getSnapshot().connection).toBe('offline'));
    expect(later.createSocket).not.toHaveBeenCalled();
    expect(later.saves).toHaveLength(1);
  });
});
