import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedRoom, loadSharedRoom } from './room-project';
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
});
