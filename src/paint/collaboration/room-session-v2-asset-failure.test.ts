import { describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations, v2Peer, v2PeerDocument } from './document-v2-fixture';
import { SharedRoomFailure } from './room-api';
import { encodeRoomBytes } from './room-bytes';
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
  it.each(['network', 'operation'] as const)(
    'retains the last verified canonical document when asset verification fails with %s',
    async (failure) => {
      const ensure = vi.fn<NonNullable<RoomSessionOptions['ensureAssets']>>(async () => {});
      const f = fixture({ ensureAssets: ensure });
      const socket = await f.connect();
      const peer = v2PeerDocument(f.doc);
      v2Operations(peer).push([result(v2Peer)]);
      const before = Y.encodeStateAsUpdate(f.doc);
      ensure.mockRejectedValue(new SharedRoomFailure(failure));
      socket.receive({
        v: 1,
        type: 'update',
        id: v2Id(12),
        revision: 2,
        epoch: 1,
        durable: true,
        update: encodeRoomBytes(Y.encodeStateAsUpdate(peer, Y.encodeStateVector(f.doc))),
      });
      await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().connection).toBe('offline'));
      await f.session.flush();
      expect(Y.encodeStateAsUpdate(f.doc)).toEqual(before);
      expect(f.session.record.confirmed).toMatchObject({ epoch: 1, revision: 1 });
      expect(f.session.record.rejected).toBe(failure === 'network' ? undefined : 'commit');
      peer.destroy();
      await f.dispose();
    },
  );
});
