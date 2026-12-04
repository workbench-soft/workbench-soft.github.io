import * as Y from 'yjs';
import { describe, expect, it, vi } from 'vitest';
import { SharedRoomFailure, createRoomApi } from './room-api';
import { createRoomSession } from './room-session';
import { encodeRoomBytes } from './room-bytes';
import { createDocumentV2History } from './document-v2-history';
import { documentV2Roots } from './document-v2-types';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations, v2Peer, v2PeerDocument } from './document-v2-fixture';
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
  it('counts a staging draft as unconfirmed without changing the captured server checkpoint', async () => {
    const f = fixture();
    await f.connect();
    const finish = f.session.trackDraft();
    expect(f.session.statusSource.getSnapshot()).toMatchObject({
      pendingOperations: 1,
      localReady: false,
      durable: false,
    });
    expect(f.session.checkpoint()).toEqual({ epoch: 1, revision: 1 });
    finish();
    finish();
    expect(f.session.statusSource.getSnapshot()).toMatchObject({
      pendingOperations: 0,
      localReady: true,
      durable: true,
    });
    await f.dispose();
  });

  it('refuses a pending generation before any session write or request without poisoning the original record', async () => {
    const f = fixture();
    await f.connect();
    await f.session.dispose();
    const record = f.session.record;
    record.pendingGeneration = {
      id: v2Id(90),
      expectedEpoch: 1,
      expectedRevision: 1,
      reason: 'checkpoint',
      document: record.document,
    };
    const request = vi.fn<typeof fetch>();
    const api = createRoomApi({ origin: record.origin, fetch: request });
    f.storage.save.mockClear();
    expect(() => createRoomSession({ api, storage: f.storage, record, doc: f.doc, state: f.state() })).toThrow(
      'generation',
    );
    expect(f.storage.save).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
    expect(record.rejected).toBeUndefined();
    await f.dispose();
  });

  it('does not let delayed generation or rejection callbacks rewrite a record after session disposal', async () => {
    const f = fixture();
    await f.connect();
    await f.session.dispose();
    const before = f.session.record;
    f.storage.save.mockClear();
    await f.session.generationChanged(2);
    await f.session.pause('commit');
    const change = vi.fn();
    await expect(f.session.preserveRejected(change)).rejects.toMatchObject({ code: 'access' });
    expect(change).not.toHaveBeenCalled();
    expect(f.storage.save).not.toHaveBeenCalled();
    expect(f.session.record).toEqual(before);
    await f.dispose();
  });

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
