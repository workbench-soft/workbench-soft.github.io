import { afterEach, describe, expect, it, vi } from 'vitest';
import { inkId } from './editor-connection-fixture';
import { memberId, roomSessionFixture } from './room-session-fixture';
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
  it.each(['frame', 'close', 'http'])('quarantines pending changes on access loss through %s', async (kind) => {
    const f = fixture();
    const socket = await f.connect();
    createSharedMetadata(f.doc).update(inkId, { opacity: 0.4 });
    await f.session.flush();
    if (kind === 'frame') socket.receive({ v: 1, type: 'access-denied', reason: 'access-changed' });
    else if (kind === 'close') socket.remoteClose(4403);
    else {
      f.online(false);
      f.request.mockImplementationOnce(async () => new Response(null, { status: 403 }));
      f.online(true);
    }
    await vi.waitFor(() => expect(f.saves.at(-1)!.rejected).toBe('access'));
    expect(f.session.record.pending).toHaveLength(1);
    expect(() => f.session.role()).toThrow('access');
    await expect(f.session.reconnect()).rejects.toThrow('access');
    expect(createSharedMetadata(f.doc).snapshot().layers[0]!.opacity).toBe(0.4);
  });

  it('expires authorization offline and preserves the queued edit for explicit recovery', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-04T00:00:00Z'));
    const f = fixture({ state: { member: { id: memberId, role: 'editor', expiresAt: Date.now() + 5000 } } });
    await f.connect();
    f.online(false);
    createSharedMetadata(f.doc).update(inkId, { name: 'Offline edit' });
    await f.session.flush();
    expect(f.session.role()).toBe('editor');
    await vi.advanceTimersByTimeAsync(5000);
    await f.session.flush();
    expect(f.session.statusSource.getSnapshot()).toMatchObject({
      error: 'access',
      connection: 'offline',
      pendingOperations: 1,
    });
    expect(f.saves.at(-1)!.rejected).toBe('access');
    expect(() => f.session.role()).toThrow();
  });
});
