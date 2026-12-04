import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations, v2PeerDocument } from './document-v2-fixture';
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
  it('reports a rejected-draft storage failure without an unhandled earlier rejection or a saved status', async () => {
    const f = fixture();
    await f.connect();
    const candidate = v2PeerDocument(f.doc),
      vector = Y.encodeStateVector(candidate);
    v2Operations(candidate).push([result()]);
    f.storage.save.mockRejectedValue(new Error('Quota exceeded'));
    await expect(
      f.session.preserveRejected({
        document: Y.encodeStateAsUpdate(candidate),
        update: Y.encodeStateAsUpdate(candidate, vector),
        conditions: { epoch: 1, expectedRevision: 1 },
      }),
    ).rejects.toMatchObject({ code: 'storage' });
    expect(f.session.statusSource.getSnapshot()).toMatchObject({ error: 'storage', localReady: false, durable: false });
    expect(f.session.record.pending).toHaveLength(1);
    candidate.destroy();
    await f.dispose();
  });

  it('preserves a completed stale result as a rejected cached draft without ever sending it', async () => {
    const f = fixture();
    const socket = await f.connect();
    const history = createDocumentV2History(f.doc, { epoch: 1, revision: () => 1 });
    await f.session.preserveRejected(() =>
      history.transact(() => v2Operations(f.doc).push([result()]), { expectedRevision: 1 }),
    );
    expect(socket.commits()).toHaveLength(0);
    expect(f.saves.at(-1)).toMatchObject({ rejected: 'commit', pending: [{ epoch: 1, expectedRevision: 1 }] });
    const recovered = new Y.Doc();
    Y.applyUpdate(recovered, f.saves.at(-1)!.document);
    expect(v2Operations(recovered).toArray()).toEqual([result()]);
    recovered.destroy();
    history.destroy();
    await f.dispose();
  });
});
