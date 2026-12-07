import * as Y from 'yjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inkId } from './editor-connection-fixture';
import { encodeRoomBytes } from './room-bytes';
import { ack, roomSessionFixture } from './room-session-fixture';
import { createSharedRasterDocument } from './shared-raster';

const fixtures: ReturnType<typeof roomSessionFixture>[] = [];
afterEach(async () => {
  for (const value of fixtures.splice(0)) await value.dispose();
});
const pixel = (value: number) => new Uint8Array([value, 0, 0, 255]);

describe('Paint offline strokes', () => {
  it('persists a finished stroke and merges it with peer pixels before durable ACK', async () => {
    const room = roomSessionFixture();
    fixtures.push(room);
    await room.connect();
    room.online(false);
    const local = createSharedRasterDocument(room.doc);
    local.append(inkId, { pixelCount: 8, runs: [{ start: 1, rgba: pixel(80) }] });
    await room.session.flush();
    const pending = room.session.record.pending;
    expect(pending).toHaveLength(1);
    expect(room.saves.at(-1)!.pending[0]!.id).toBe(pending[0]!.id);
    expect(room.session.statusSource.getSnapshot().durable).toBe(false);

    const peerDoc = new Y.Doc();
    Y.applyUpdate(peerDoc, room.session.record.confirmed!.document);
    const peer = createSharedRasterDocument(peerDoc);
    peer.append(inkId, { pixelCount: 8, runs: [{ start: 2, rgba: pixel(160) }] });
    room.server({ revision: 2, update: encodeRoomBytes(Y.encodeStateAsUpdate(peerDoc)) });

    room.online(true);
    const socket = await room.connect(1);
    expect(socket.commits()).toHaveLength(1);
    expect(socket.commits()[0]!.id).toBe(pending[0]!.id);
    const pixels = local.render(inkId, new Uint8ClampedArray(32));
    expect(pixels.slice(4, 8)).toEqual(Uint8ClampedArray.from(pixel(80)));
    expect(pixels.slice(8, 12)).toEqual(Uint8ClampedArray.from(pixel(160)));
    expect(room.session.statusSource.getSnapshot().durable).toBe(false);
    socket.receive(ack(pending[0]!.id, 3));
    await vi.waitFor(() => expect(room.session.statusSource.getSnapshot().durable).toBe(true));
    expect(room.session.record.pending).toEqual([]);
    const durable = new Y.Doc();
    Y.applyUpdate(durable, room.session.record.confirmed!.document);
    const retained = createSharedRasterDocument(durable).render(inkId, new Uint8ClampedArray(32));
    expect(retained).toEqual(pixels);
    durable.destroy();
    peerDoc.destroy();
    peer.destroy();
    local.destroy();
  });
});
