import { describe, expect, it, vi } from 'vitest';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations } from './document-v2-fixture';
import { createDocumentV2History } from './document-v2-history';
import { SharedRoomFailure } from './room-api';
import { ack, deferred, roomSessionFixture } from './room-session-fixture';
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
  it('uploads locally persisted assets before a commit and ignores even a matching ACK until that commit is sent', async () => {
    const uploading = deferred();
    const upload = vi.fn<NonNullable<RoomSessionOptions['uploadAssets']>>(() => uploading.promise);
    const f = fixture({ uploadAssets: upload });
    const socket = await f.connect();
    const history = createDocumentV2History(f.doc, { epoch: 1, revision: () => 1 });
    history.transact(() => v2Operations(f.doc).push([result()]), { expectedRevision: 1 });
    await f.session.flush();
    await vi.waitFor(() => expect(upload).toHaveBeenCalledTimes(1));
    const pending = f.saves.at(-1)!.pending[0]!;
    expect(upload.mock.calls[0]![0].assets.has('f'.repeat(64))).toBe(true);
    expect(socket.commits()).toHaveLength(0);
    socket.receive({ ...ack(pending.id, 2), epoch: 1 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(f.session.record.pending).toHaveLength(1);
    uploading.resolve();
    await vi.waitFor(() => expect(socket.commits()).toHaveLength(1));
    socket.receive({ ...ack(pending.id, 2), epoch: 1 });
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().durable).toBe(true));
    history.destroy();
    await f.dispose();
  });

  it('retains the saved update when private asset upload loses the network and uploads it again after fresh authorization', async () => {
    const upload = vi.fn<NonNullable<RoomSessionOptions['uploadAssets']>>(async () => {});
    upload.mockRejectedValueOnce(new SharedRoomFailure('network'));
    const f = fixture({ uploadAssets: upload });
    const socket = await f.connect();
    const history = createDocumentV2History(f.doc, { epoch: 1, revision: () => 1 });
    history.transact(() => v2Operations(f.doc).push([result()]), { expectedRevision: 1 });
    await f.session.flush();
    await vi.waitFor(() => expect(f.session.statusSource.getSnapshot().connection).toBe('offline'));
    expect(socket.commits()).toHaveLength(0);
    const pending = f.session.record.pending[0]!;
    expect(f.session.record.rejected).toBeUndefined();
    const reconnect = f.session.reconnect();
    const second = await f.connect(1);
    await reconnect;
    await vi.waitFor(() => expect(second.commits()).toHaveLength(1));
    expect(second.commits()[0]).toMatchObject({ id: pending.id, epoch: 1, expectedRevision: 1 });
    expect(upload).toHaveBeenCalledTimes(2);
    history.destroy();
    await f.dispose();
  });
});
