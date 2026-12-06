import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { inkId } from './editor-connection-fixture';
import { roomSessionFixture, unknownId } from './room-session-fixture';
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

describe('authenticated room outbox', () => {
  it('freezes on quota failure without sending or claiming local readiness', async () => {
    const f = fixture();
    const socket = await f.connect();
    f.storage.save.mockRejectedValueOnce(new DOMException('Quota exceeded', 'QuotaExceededError'));
    createSharedMetadata(f.doc).update(inkId, { name: 'Preserved in memory' });
    await expect(f.session.flush()).rejects.toThrow('storage');
    expect(socket.commits()).toHaveLength(0);
    expect(f.session.record).toMatchObject({ rejected: 'storage', pending: [expect.any(Object)] });
    expect(f.session.statusSource.getSnapshot()).toMatchObject({ error: 'storage', localReady: false, durable: false });
    expect(() => f.session.role()).toThrow();
    expect(createSharedMetadata(f.doc).snapshot().layers[0]!.name).toBe('Preserved in memory');
    await expect(f.session.reconnect()).rejects.toThrow('access');
  });

  it('persists commit rejection and never retries the rejected outbox automatically', async () => {
    const f = fixture();
    const socket = await f.connect();
    createSharedMetadata(f.doc).update(inkId, { opacity: 0.4 });
    await f.session.flush();
    const sent = socket.commits()[0]!;
    socket.receive({ v: 1, type: 'reject', id: sent.id, reason: 'operation-quota', revision: 1 });
    await vi.waitFor(() => expect(f.saves.at(-1)!.rejected).toBe('commit'));
    expect(f.session.record.pending[0]!.id).toBe(sent.id);
    expect(f.session.statusSource.getSnapshot()).toMatchObject({ error: 'commit', durable: false });
    const requests = f.request.mock.calls.length;
    await expect(f.session.reconnect()).rejects.toThrow('access');
    f.online(true);
    await Promise.resolve();
    expect(f.request).toHaveBeenCalledTimes(requests);
    expect(() => f.session.role()).toThrow();
  });

  it('bounds malformed remote frames and rejects unsupported document changes before touching the live document', async () => {
    const f = fixture();
    const socket = await f.connect();
    const before = Y.encodeStateAsUpdate(f.doc);
    socket.receive({ v: 1, type: 'update', id: unknownId, revision: 2, update: 'not base64', durable: true });
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().error).toBe('commit'));
    expect(Y.encodeStateAsUpdate(f.doc)).toEqual(before);
    expect(f.session.record.pending).toEqual([]);
    expect(f.saves.at(-1)!.rejected).toBe('commit');
  });
});
