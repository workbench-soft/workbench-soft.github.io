import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedRoom, loadSharedRoom, recoverSharedRoom } from './room-project';
import { roomProjectFixture } from './room-project-service-fixture';
import { appendRoomPixel, roomPixels, roomTestIdentity as identity } from './room-load-fixture';
import { validateRoomDocument } from './room-load-document';

describe('editable cached shared reload', () => {
  it('uses only the last confirmed baseline and queued edits when an unexpired grant goes offline', async () => {
    const f = roomProjectFixture();
    const initial = await createSharedRoom({ ...f, name: 'Offline room', identity, consent: true });
    const layer = validateRoomDocument(initial.doc).layers[0].id;
    const update = appendRoomPixel(initial.doc, layer, 0);
    const record = {
      ...initial.record,
      document: Y.encodeStateAsUpdate(initial.doc),
      pending: [{ id: crypto.randomUUID(), update }],
    };
    await f.storage.save(record);
    f.flags.failState = true;
    const offline = await loadSharedRoom({ ...f, record });
    expect(offline.offline).toBe(true);
    expect(offline.state?.member.role).toBe('owner');
    expect(offline.state?.revision).toBe(record.confirmed!.revision);
    expect(offline.record.pending).toEqual(record.pending);
    expect(offline.record.confirmed).toEqual(initial.record.confirmed);
    expect(roomPixels(offline).slice(0, 4)).toEqual([255, 0, 0, 255]);
    expect(f.requests.filter((request) => request.path.endsWith('/commits'))).toHaveLength(0);
    offline.dispose();
    initial.dispose();
    f.doc.destroy();
  });

  it('cannot turn unqueued cached changes into editable offline state', async () => {
    const f = roomProjectFixture();
    const initial = await createSharedRoom({ ...f, name: 'Confirmed only', identity, consent: true });
    appendRoomPixel(initial.doc, validateRoomDocument(initial.doc).layers[0].id, 0);
    const record = { ...initial.record, document: Y.encodeStateAsUpdate(initial.doc), pending: [] };
    await f.storage.save(record);
    f.flags.failState = true;
    const offline = await loadSharedRoom({ ...f, record });
    expect(offline.offline).toBe(true);
    expect(roomPixels(offline)).toEqual([...f.source.layers[0].pixels]);
    offline.dispose();
    initial.dispose();
    f.doc.destroy();
  });

  it('keeps expired, missing or stale canonical grants recovery-only until an authorized state is fetched', async () => {
    const f = roomProjectFixture();
    const initial = await createSharedRoom({ ...f, name: 'Expired', identity, consent: true });
    const variants = [
      { ...initial.record, member: { ...initial.record.member!, expiresAt: Date.now() - 1 } },
      { ...initial.record, confirmed: undefined },
      { ...initial.record, revision: initial.record.revision + 1 },
    ];
    for (const record of variants) {
      await f.storage.save(record);
      f.flags.failState = true;
      await expect(loadSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'network' });
      const recovery = await recoverSharedRoom({ storage: f.storage, record });
      expect(recovery.state).toBeNull();
      expect(recovery.offline).toBeUndefined();
      recovery.dispose();
      expect(f.records.get(record.id)?.rejected).toBeUndefined();
    }
    initial.dispose();
    f.doc.destroy();
  });
});
