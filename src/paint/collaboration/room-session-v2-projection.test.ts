import { describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations, v2Peer, v2PeerDocument } from './document-v2-fixture';
import { encodeRoomBytes } from './room-bytes';
import { deferred, roomSessionFixture } from './room-session-fixture';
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
const result = (author = v2Member) => ({
  id: v2Id(10),
  author,
  epoch: 1,
  layerId: v2Layer,
  kind: 'result' as const,
  asset: 'f'.repeat(64),
  rect: { x: 0, y: 0, w: 1, h: 1 },
  mask: null,
  object: null,
  basedOnRevision: 1,
});

describe('Epoch-bound authenticated room sessions', () => {
  it('stages remote immutable assets before any Y.Doc projection or canonical cache advance', async () => {
    const asset = deferred();
    const ensure = vi.fn<NonNullable<RoomSessionOptions['ensureAssets']>>(async () => {});
    const f = fixture({ ensureAssets: ensure });
    const socket = await f.connect();
    const peer = v2PeerDocument(f.doc);
    v2Operations(peer).push([result(v2Peer)]);
    const update = Y.encodeStateAsUpdate(peer, Y.encodeStateVector(f.doc));
    const before = Y.encodeStateAsUpdate(f.doc),
      saves = f.saves.length;
    ensure.mockImplementation(() => asset.promise);
    socket.receive({
      v: 1,
      type: 'update',
      id: v2Id(12),
      revision: 2,
      epoch: 1,
      durable: true,
      update: encodeRoomBytes(update),
    });
    await vi.waitFor(() => expect(ensure.mock.calls.at(-1)?.[0]).toMatchObject({ version: 2, epoch: 1 }));
    expect(Y.encodeStateAsUpdate(f.doc)).toEqual(before);
    expect(f.saves).toHaveLength(saves);
    asset.resolve();
    await vi.waitFor(() => expect(f.session.record.revision).toBe(2));
    await f.session.flush();
    expect(v2Operations(f.doc).length).toBe(1);
    expect(f.saves.at(-1)!.confirmed).toMatchObject({ epoch: 1, revision: 2 });
    peer.destroy();
    await f.dispose();
  });

  it('discards late asset completion after disposal without modifying the cached document', async () => {
    const asset = deferred();
    const ensure = vi.fn<NonNullable<RoomSessionOptions['ensureAssets']>>(async () => {});
    const f = fixture({ ensureAssets: ensure });
    const socket = await f.connect();
    const peer = v2PeerDocument(f.doc);
    v2Operations(peer).push([result(v2Peer)]);
    const before = Y.encodeStateAsUpdate(f.doc),
      saves = f.saves.length;
    ensure.mockImplementation(() => asset.promise);
    socket.receive({
      v: 1,
      type: 'update',
      id: v2Id(12),
      revision: 2,
      epoch: 1,
      durable: true,
      update: encodeRoomBytes(Y.encodeStateAsUpdate(peer, Y.encodeStateVector(f.doc))),
    });
    await vi.waitFor(() => expect(ensure.mock.calls.at(-1)?.[0]).toMatchObject({ version: 2 }));
    await f.session.dispose();
    asset.resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(Y.encodeStateAsUpdate(f.doc)).toEqual(before);
    expect(f.saves).toHaveLength(saves);
    peer.destroy();
    await f.dispose();
  });
});
