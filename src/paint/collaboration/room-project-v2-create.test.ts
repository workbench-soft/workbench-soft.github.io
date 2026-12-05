import { describe, expect, it } from 'vitest';
import { createSharedRoom, loadSharedRoom } from './room-project';
import { roomProjectFixture } from './room-project-service-fixture';
import { readDocumentV2 } from './document-v2-read';
import { roomV2Fixture, roomV2Identity, roomV2Pixels } from './room-project-v2-fixture';
import { captureRoomSource } from './room-project-source';

describe('v2 private project creation', () => {
  it('opts in explicitly and preserves text, object identity and an off-canvas original with private assets', async () => {
    const f = await roomV2Fixture();
    const snapshot = readDocumentV2(f.prepared.doc);
    const rendered = await roomV2Pixels(f.prepared);
    expect(f.requests[0].body.documentVersion).toBe(2);
    expect(f.requests.every((request) => request.saved)).toBe(true);
    expect(snapshot.layers[0].createdBy).toBe(f.prepared.record.member!.id);
    expect(snapshot.operations).toHaveLength(0);
    expect(snapshot.layers[0].object).toMatchObject({
      text: { value: 'Editable' },
      objectLayer: true,
      originalRaster: { width: 4, matrix: [1, 0, 0, 1, -2, 0] },
    });
    expect(rendered.layers[0].pixels).toEqual(f.source.layers[0].pixels);
    expect(rendered.layers[0].originalPixels).toEqual(f.source.layers[0].object!.originalRaster!.pixels);
    expect(f.prepared.record).toMatchObject({ documentVersion: 2, epoch: 1, confirmed: { epoch: 1, revision: 1 } });
    expect(f.requests.filter((request) => request.method === 'PUT')).toHaveLength(2);
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('retains exact owner-bound initialization bytes and receipt identity after an interrupted upload', async () => {
    const f = roomProjectFixture(2);
    f.flags.failInitialize = true;
    await expect(
      createSharedRoom({
        ...f,
        name: 'Retry rich source',
        identity: roomV2Identity,
        consent: true,
        documentVersion: 2,
      }),
    ).rejects.toMatchObject({ code: 'network' });
    const saved = [...f.records.values()][0];
    f.source.layers[0].pixels.fill(0);
    const ready = await loadSharedRoom({ ...f, record: saved });
    const attempts = f.requests.filter((request) => request.path.endsWith('/initialize'));
    expect(attempts[1].body).toEqual(attempts[0].body);
    expect(attempts[0].body.epoch).toBe(1);
    expect((await roomV2Pixels(ready)).layers[0].pixels[0]).toBe(10);
    ready.dispose();
    f.doc.destroy();
  });
  it('never silently flattens retained metadata into a legacy room and captures nested source data before yielding', async () => {
    const f = await roomV2Fixture();
    const before = f.requests.length;
    await expect(
      createSharedRoom({ ...f, name: 'Legacy', identity: roomV2Identity, consent: true }),
    ).rejects.toMatchObject({ code: 'operation' });
    expect(f.requests).toHaveLength(before);
    const original = f.source.layers[0].object!.originalRaster!;
    const capture = captureRoomSource(f.source, 'local-copy', 2);
    original.pixels.fill(0);
    original.matrix[4] = 999;
    f.source.layers[0].object!.text!.value = 'Changed later';
    const captured = await capture;
    expect([...captured.assets.values()].some((asset) => asset.width === 4 && asset.bytes[0] === 80)).toBe(true);
    f.prepared.dispose();
    f.doc.destroy();
  });
});
