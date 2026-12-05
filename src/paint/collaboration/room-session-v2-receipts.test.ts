import { describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations } from './document-v2-fixture';
import { createDocumentV2History } from './document-v2-history';
import { documentV2Roots } from './document-v2-types';
import { encodeRoomBytes } from './room-bytes';
import { ack, roomSessionFixture } from './room-session-fixture';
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
  it('persists immutable epoch, expected revision and field guards before send, and replays them unchanged after a lost ACK', async () => {
    const f = fixture();
    const socket = await f.connect();
    const history = createDocumentV2History(f.doc, {
      epoch: 1,
      revision: () => f.session.checkpoint()?.revision ?? null,
    });
    history.transact(
      () => {
        f.doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('name', 'Prepared');
        v2Operations(f.doc).push([result()]);
      },
      { expectedRevision: 1 },
    );
    await f.session.flush();
    await vi.waitFor(() => expect(socket.commits()).toHaveLength(1));
    const sent = socket.commits()[0]!;
    expect(sent).toMatchObject({ epoch: 1, expectedRevision: 1 });
    expect(f.saves.at(-1)!.pending[0]).toMatchObject({ id: sent.id, epoch: 1, expectedRevision: 1 });
    f.server({ revision: 2, update: encodeRoomBytes(Y.encodeStateAsUpdate(f.doc)) });
    socket.remoteClose();
    const reconnect = f.session.reconnect();
    const second = await f.connect(1);
    await reconnect;
    await vi.waitFor(() => expect(second.commits()).toHaveLength(1));
    expect(second.commits()[0]).toEqual(sent);
    second.receive({ ...ack(sent.id as string, 2), epoch: 1 });
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().durable).toBe(true));
    expect(f.session.record.confirmed).toMatchObject({ epoch: 1, revision: 2 });
    history.undo();
    await f.session.flush();
    await vi.waitFor(() => expect(second.commits()).toHaveLength(2));
    expect(second.commits()[1]).toMatchObject({
      epoch: 1,
      expectedRevision: 2,
      guards: [{ layerId: v2Layer, field: 'name', item: expect.objectContaining({ client: expect.any(Number) }) }],
    });
    history.destroy();
    await f.dispose();
  });
});
