import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedRoom, loadSharedRoom, recoverSharedRoom } from './room-project';
import { roomProjectFixture } from './room-project-service-fixture';
import { appendRoomPixel, roomPixels, roomTestIdentity as identity } from './room-load-fixture';
import { validateRoomDocument } from './room-load-document';

describe('authoritative shared-room reconstruction', () => {
  it('merges the pending FIFO with the current server state and retains it until durable receipts arrive', async () => {
    const f = roomProjectFixture();
    const local = await createSharedRoom({ ...f, name: 'Queued changes', identity, consent: true });
    const layer = validateRoomDocument(local.doc).layers[0].id;
    const first = appendRoomPixel(local.doc, layer, 0);
    const second = appendRoomPixel(local.doc, layer, 1, [0, 255, 0, 255]);
    const record = {
      ...local.record,
      document: Y.encodeStateAsUpdate(local.doc),
      pending: [
        { id: crypto.randomUUID(), update: first },
        { id: crypto.randomUUID(), update: second },
      ],
    };
    await f.storage.save(record);
    appendRoomPixel(f.doc, layer, 3, [0, 0, 255, 255]);
    f.changeState((state) => ({ ...state, revision: 2 }));
    const prepared = await loadSharedRoom({ ...f, record });
    expect(roomPixels(prepared)).toEqual([255, 0, 0, 255, 0, 255, 0, 255, 70, 80, 90, 255, 0, 0, 255, 255]);
    expect(prepared.record.pending).toEqual(record.pending);
    expect(prepared.record.revision).toBe(2);
    expect(f.requests.some((request) => request.path.endsWith('/commits'))).toBe(false);
    prepared.dispose();
    local.dispose();
    f.doc.destroy();
  });

  it('does not merge arbitrary cached artwork when the pending outbox is empty', async () => {
    const f = roomProjectFixture();
    const local = await createSharedRoom({ ...f, name: 'Canonical only', identity, consent: true });
    appendRoomPixel(local.doc, validateRoomDocument(local.doc).layers[0].id, 0);
    const record = { ...local.record, document: Y.encodeStateAsUpdate(local.doc), pending: [] };
    await f.storage.save(record);
    const prepared = await loadSharedRoom({ ...f, record });
    expect(roomPixels(prepared)).toEqual([...f.source.layers[0].pixels]);
    expect(prepared.doc.getArray('paint:raster:v1').length).toBe(0);
    prepared.dispose();
    local.dispose();
    f.doc.destroy();
  });

  it('preserves the full cached artwork when a queued update has missing dependencies', async () => {
    const f = roomProjectFixture();
    const local = await createSharedRoom({ ...f, name: 'Recovery', identity, consent: true });
    const layer = validateRoomDocument(local.doc).layers[0].id;
    appendRoomPixel(local.doc, layer, 0);
    const incomplete = appendRoomPixel(local.doc, layer, 1, [0, 255, 0, 255]);
    const record = {
      ...local.record,
      document: Y.encodeStateAsUpdate(local.doc),
      pending: [{ id: crypto.randomUUID(), update: incomplete }],
    };
    await f.storage.save(record);
    await expect(loadSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'operation' });
    const retained = f.records.get(record.id)!;
    expect(retained.document).toEqual(record.document);
    expect(retained.pending).toEqual(record.pending);
    expect(retained.rejected).toBe('commit');
    const before = f.requests.length;
    await expect(loadSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'operation' });
    expect(f.requests).toHaveLength(before);
    const recovery = await recoverSharedRoom({ storage: f.storage, record: retained });
    expect(recovery.state).toBeNull();
    expect(roomPixels(recovery).slice(0, 8)).toEqual([255, 0, 0, 255, 0, 255, 0, 255]);
    expect(f.requests).toHaveLength(before);
    recovery.dispose();
    local.dispose();
    f.doc.destroy();
  });

  it('keeps network failures retryable but quarantines pending edits after a downgrade to viewer', async () => {
    const f = roomProjectFixture();
    const local = await createSharedRoom({ ...f, name: 'Permission change', identity, consent: true });
    const update = appendRoomPixel(local.doc, validateRoomDocument(local.doc).layers[0].id, 0);
    const record = {
      ...local.record,
      document: Y.encodeStateAsUpdate(local.doc),
      pending: [{ id: crypto.randomUUID(), update }],
    };
    await f.storage.save(record);
    f.flags.failState = true;
    const offline = await loadSharedRoom({ ...f, record });
    expect(offline.offline).toBe(true);
    expect(offline.record.pending).toEqual(record.pending);
    expect(offline.record.rejected).toBeUndefined();
    offline.dispose();
    f.flags.viewer = true;
    await expect(loadSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'access' });
    expect(f.records.get(record.id)).toMatchObject({
      document: record.document,
      pending: record.pending,
      rejected: 'access',
    });
    const before = f.requests.length;
    await expect(
      loadSharedRoom({ ...f, record: { ...record, origin: 'https://another-service.example' } }),
    ).rejects.toMatchObject({ code: 'access' });
    expect(f.requests).toHaveLength(before);
    local.dispose();
    f.doc.destroy();
  });
});
