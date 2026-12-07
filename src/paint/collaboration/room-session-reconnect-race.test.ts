import { afterEach, describe, expect, it, vi } from 'vitest';
import { deferred, roomSessionFixture } from './room-session-fixture';
import { inkId } from './editor-connection-fixture';
import { createSharedRasterDocument } from './shared-raster';

const fixtures: ReturnType<typeof roomSessionFixture>[] = [];
afterEach(async () => {
  for (const value of fixtures.splice(0)) await value.dispose();
});

describe('Paint superseded socket connection', () => {
  it('restarts after offline/online while a stale server state request is pending', async () => {
    const room = roomSessionFixture();
    fixtures.push(room);
    await room.connect();
    const staleState = deferred<Response>();
    room.request.mockImplementationOnce(() => staleState.promise);
    const abandoned = room.session.reconnect();
    await vi.waitFor(() => expect(room.request.mock.calls.length).toBeGreaterThanOrEqual(3));

    room.online(false);
    const local = createSharedRasterDocument(room.doc);
    local.append(inkId, {
      pixelCount: 8,
      runs: [{ start: 3, rgba: new Uint8Array([35, 55, 75, 255]) }],
    });
    await room.session.flush();
    const id = room.session.record.pending[0]!.id;
    room.online(true);
    const fresh = await room.connect(1);
    expect(fresh.commits()[0]!.id).toBe(id);
    staleState.resolve(Response.json(room.state()));
    await expect(abandoned).rejects.toThrow();
    expect(room.session.statusSource.getSnapshot().connection).toBe('connected');
    expect(fresh.commits()).toHaveLength(1);
    local.destroy();
  });
});
