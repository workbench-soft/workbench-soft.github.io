import { describe, expect, it } from 'vitest';
import { createSharedRoom, loadSharedRoom, recoverSharedRoom } from './room-project';
import { roomProjectFixture } from './room-project-service-fixture';
import { roomPixels, roomTestIdentity as identity } from './room-load-fixture';

describe('verified private shared assets', () => {
  it('repairs a corrupt local asset through an authorized fetch and verifies its hash before using pixels', async () => {
    const f = roomProjectFixture();
    const initial = await createSharedRoom({ ...f, name: 'Verified', identity, consent: true });
    const cached = [...f.assets.values()][0];
    cached.bytes[0] ^= 255;
    const loaded = await loadSharedRoom({ ...f, record: initial.record });
    expect(roomPixels(loaded)).toEqual([...f.source.layers[0].pixels]);
    expect(f.requests.filter((request) => request.path.includes('/assets/') && request.method === 'GET')).toHaveLength(
      1,
    );
    expect([...f.assets.values()][0].bytes[0]).toBe(10);
    loaded.dispose();
    initial.dispose();
    f.doc.destroy();
  });

  it('refuses corrupt remote or cached pixels and leaves the existing document intact', async () => {
    const f = roomProjectFixture();
    const initial = await createSharedRoom({ ...f, name: 'Integrity', identity, consent: true });
    const record = structuredClone(initial.record);
    [...f.assets.values()][0].bytes[0] ^= 255;
    f.flags.corruptAsset = true;
    await expect(loadSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'operation' });
    expect(f.records.get(record.id)?.document).toEqual(record.document);
    expect(f.records.get(record.id)?.rejected).toBe('commit');
    const before = f.requests.length;
    await expect(recoverSharedRoom({ storage: f.storage, record })).rejects.toMatchObject({ code: 'operation' });
    expect(f.requests).toHaveLength(before);
    initial.dispose();
    f.doc.destroy();
  });

  it('requires cached asset ownership, dimensions and exact byte length even during offline recovery', async () => {
    const f = roomProjectFixture();
    const initial = await createSharedRoom({ ...f, name: 'Dimensions', identity, consent: true });
    const asset = [...f.assets.values()][0];
    for (const changed of [
      { ...asset, width: 1 },
      { ...asset, roomId: 'other-room' },
      { ...asset, bytes: asset.bytes.subarray(1) },
    ]) {
      f.assets.set(asset.id, changed);
      await expect(recoverSharedRoom({ storage: f.storage, record: initial.record })).rejects.toMatchObject({
        code: 'operation',
      });
    }
    initial.dispose();
    f.doc.destroy();
  });
});
