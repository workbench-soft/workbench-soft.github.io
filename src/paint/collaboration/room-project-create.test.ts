import { describe, expect, it, vi } from 'vitest';
import { createSharedRoom, loadSharedRoom } from './room-project';
import { roomProjectFixture } from './room-project-service-fixture';
import { validateRoomDocument } from './room-load-document';
import { captureRoomSource } from './room-project-source';

const identity = { name: 'Painter', color: '#123456' };

describe('private room creation', () => {
  it('locks before publishing credentials, caches immutable assets, and deduplicates transparent/shared bases', async () => {
    const f = roomProjectFixture();
    f.source.layers.push({ ...f.source.layers[0], name: 'Hidden', visible: false });
    f.source.layers.push({ ...f.source.layers[0], name: 'Empty', pixels: new Uint8ClampedArray(16) });
    const onRecord = vi.fn(async () => {
      expect(f.records.size).toBe(0);
      expect(f.requests).toHaveLength(0);
    });
    const prepared = await createSharedRoom({
      ...f,
      source: f.source,
      name: 'Private artwork',
      identity,
      consent: true,
      onRecord,
    });
    const schema = validateRoomDocument(prepared.doc);
    expect(onRecord).toHaveBeenCalledOnce();
    expect(f.requests.every((request) => request.saved)).toBe(true);
    expect(f.requests.filter((request) => request.method === 'PUT')).toHaveLength(1);
    expect(schema.layers.map((layer) => layer.asset)).toEqual([schema.layers[0].asset, schema.layers[0].asset, null]);
    expect(schema.layers[1].visible).toBe(false);
    const region = { x: 1, y: 0, w: 1, h: 2 };
    const pixels = prepared.readBase(schema.layers[0].id, region);
    expect([...pixels]).toEqual([40, 50, 60, 255, 100, 110, 120, 255]);
    pixels.fill(0);
    expect(prepared.readBase(schema.layers[0].id, region)[0]).toBe(40);
    expect([...prepared.readBase(schema.layers[2].id, region)]).toEqual(Array(8).fill(0));
    expect(() => prepared.readBase(schema.layers[0].id, { ...region, x: -1 })).toThrow();
    const destroyed = vi.fn();
    prepared.doc.on('destroy', destroyed);
    prepared.dispose();
    prepared.dispose();
    expect(destroyed).toHaveBeenCalledOnce();
    expect(() => prepared.readBase(schema.layers[0].id, region)).toThrow('unavailable');
    expect(f.storage.close).not.toHaveBeenCalled();
    f.doc.destroy();
  });

  it('enforces consent and cleans orphaned cache if local persistence fails before any request', async () => {
    const f = roomProjectFixture();
    await expect(
      createSharedRoom({ ...f, name: 'Private', identity, consent: false as unknown as true }),
    ).rejects.toMatchObject({ code: 'operation' });
    expect(f.records.size).toBe(0);
    expect(f.requests).toHaveLength(0);
    f.failSave(true);
    await expect(createSharedRoom({ ...f, name: 'Private', identity, consent: true })).rejects.toMatchObject({
      code: 'storage',
    });
    expect(f.assets.size).toBe(0);
    expect(f.records.size).toBe(0);
    expect(f.requests).toHaveLength(0);
    expect(f.storage.remove).toHaveBeenCalledOnce();
    f.doc.destroy();
  });

  it('retains the original credentials, snapshot and initialization UUID through a failed upload attempt', async () => {
    const f = roomProjectFixture();
    f.flags.failInitialize = true;
    await expect(createSharedRoom({ ...f, name: 'Retry', identity, consent: true })).rejects.toMatchObject({
      code: 'network',
    });
    const saved = [...f.records.values()][0];
    expect(saved.rejected).toBeUndefined();
    expect(saved.initializationId).toMatch(/^[a-f0-9-]{36}$/);
    f.source.layers[0].pixels.fill(0);
    const prepared = await loadSharedRoom({ ...f, record: saved });
    const attempts = f.requests.filter((request) => request.path.endsWith('/initialize'));
    expect(attempts).toHaveLength(2);
    expect(attempts[1].body).toEqual(attempts[0].body);
    expect(prepared.record.token).toBe(saved.token);
    expect(prepared.record.member?.role).toBe('owner');
    const layer = validateRoomDocument(prepared.doc).layers[0];
    expect(prepared.readBase(layer.id, { x: 0, y: 0, w: 1, h: 1 })[0]).toBe(10);
    prepared.dispose();
    f.doc.destroy();
  });

  it('copies all source layers before asynchronous hashing can observe another edit', async () => {
    const f = roomProjectFixture();
    f.source.layers.push({ ...f.source.layers[0], name: 'Second' });
    const pending = captureRoomSource(f.source, 'opaque-local-id');
    f.source.layers[1].pixels.fill(0);
    f.source.layers[1].name = 'Changed later';
    const captured = await pending;
    expect(captured.assets.size).toBe(1);
    expect([...captured.assets.values()][0].bytes[0]).toBe(10);
    f.doc.destroy();
  });
});
