import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { joinSharedRoom, loadSharedRoom, recoverSharedRoom } from './room-project';
import { readDocumentV2 } from './document-v2-read';
import { roomV2Fixture, roomV2Identity, roomV2Patch, roomV2Pixels, roomV2Update } from './room-project-v2-fixture';
import { serverState } from './room-load-state';

describe('v2 authorized and cached loading', () => {
  it('discovers a v2 invitation without upgrading legacy documents and preserves original source pixels', async () => {
    const f = await roomV2Fixture();
    const invitation = `https://workbench-soft.com/paint/#room=${f.prepared.record.room}&invite=${f.invite}`;
    const joined = await joinSharedRoom({ ...f, invitation, identity: roomV2Identity });
    expect(joined.record).toMatchObject({ documentVersion: 2, epoch: 1, member: { role: 'editor' } });
    expect(joined.record.joinInvite).toBeUndefined();
    const rendered = await roomV2Pixels(joined);
    expect(rendered.layers[0].object?.text?.value).toBe('Editable');
    expect(rendered.layers[0].originalPixels).toEqual(f.source.layers[0].object!.originalRaster!.pixels);
    for (const state of [
      { ...joined.state, epoch: 0 },
      { ...joined.state, epoch: undefined },
      { ...joined.state, documentVersion: 1 },
      { ...joined.state, revision: 0 },
    ])
      expect(() => serverState(state, joined.record)).toThrow();
    joined.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('rebuilds editable offline state from confirmed epoch plus the exact original queued update', async () => {
    const f = await roomV2Fixture();
    const operation = roomV2Patch(f.prepared);
    const update = roomV2Update(f.prepared.doc, operation);
    const record = {
      ...f.prepared.record,
      document: Y.encodeStateAsUpdate(f.prepared.doc),
      pending: [{ id: crypto.randomUUID(), update, epoch: 1, expectedRevision: 1 }],
    };
    await f.storage.save(record);
    f.flags.failState = true;
    const offline = await loadSharedRoom({ ...f, record });
    expect(offline.offline).toBe(true);
    expect(offline.record.confirmed).toEqual(record.confirmed);
    expect(offline.record.pending).toEqual(record.pending);
    expect((await roomV2Pixels(offline)).layers[0].pixels.slice(0, 4)).toEqual(new Uint8ClampedArray([255, 0, 0, 255]));
    const before = f.requests.length;
    const cached = await recoverSharedRoom({ storage: f.storage, record: offline.record });
    expect(cached.state).toBeNull();
    expect((await roomV2Pixels(cached)).layers[0].object?.text?.value).toBe('Editable');
    expect(f.requests).toHaveLength(before);
    cached.dispose();
    offline.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('rejects stale queued epochs and never replaces the original cached recovery document', async () => {
    const f = await roomV2Fixture();
    const update = roomV2Update(f.prepared.doc, roomV2Patch(f.prepared));
    const record = {
      ...f.prepared.record,
      document: Y.encodeStateAsUpdate(f.prepared.doc),
      pending: [{ id: crypto.randomUUID(), update, epoch: 2 }],
    };
    await f.storage.save(record);
    await expect(loadSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'operation' });
    expect(f.records.get(record.id)).toMatchObject({
      rejected: 'commit',
      document: record.document,
      pending: record.pending,
    });
    const cached = await recoverSharedRoom({ storage: f.storage, record });
    expect(readDocumentV2(cached.doc).epoch).toBe(1);
    expect((await roomV2Pixels(cached)).layers[0].pixels.slice(0, 4)).toEqual(new Uint8ClampedArray([255, 0, 0, 255]));
    cached.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
});
