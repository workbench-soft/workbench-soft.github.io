import { describe, expect, it, vi } from 'vitest';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations } from './document-v2-fixture';
import { createDocumentV2History } from './document-v2-history';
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
  it.each(['socket', 'authenticated-list'])(
    'quarantines an old-epoch queue after a generation change from %s',
    async (source) => {
      const f = fixture();
      const socket = await f.connect();
      const history = createDocumentV2History(f.doc, { epoch: 1, revision: () => 1 });
      history.transact(() => v2Operations(f.doc).push([result()]), { expectedRevision: 1 });
      await f.session.flush();
      const pending = f.session.record.pending;
      if (source === 'authenticated-list') await f.session.generationChanged(2);
      else
        socket.receive({
          v: 1,
          type: 'generation',
          id: v2Id(50),
          epoch: 2,
          revision: 2,
          documentVersion: 2,
          reason: 'resize',
          durable: true,
        });
      await vi.waitFor(() => expect(f.session.record.latestEpoch).toBe(2));
      await f.session.flush();
      expect(f.session.record).toMatchObject({ epoch: 1, rejected: 'commit', latestEpoch: 2 });
      expect(f.session.record.pending).toEqual(pending);
      expect(f.session.record.confirmed?.epoch).toBe(1);
      expect(f.session.statusSource.getSnapshot().error).toBe('conflict');
      expect(() => f.session.role()).toThrow();
      await expect(f.session.reconnect()).rejects.toMatchObject({ code: 'access' });
      expect(f.createSocket).toHaveBeenCalledTimes(1);
      history.destroy();
      await f.dispose();
    },
  );
});
