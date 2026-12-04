import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedRoom, captureRoomGeneration } from './room-project';
import { roomProjectFixture } from './room-project-service-fixture';
import { roomV2Fixture, roomV2Identity } from './room-project-v2-fixture';
import { readDocumentV2 } from './document-v2-read';

describe('explicit generation source capture', () => {
  it('authors a restored tombstoned layer with the current member while preserving its stable identity', async () => {
    const f = await roomV2Fixture();
    const current = readDocumentV2(f.prepared.doc);
    const tombstone = { ...current.layers[0], id: 'f'.repeat(32), createdBy: crypto.randomUUID(), deleted: true };
    const previous = { ...current, layers: [...current.layers, tombstone] };
    const source = { ...f.source, layers: [{ ...f.source.layers[0], id: tombstone.id }] };
    const draft = await captureRoomGeneration({
      source,
      previous,
      record: f.prepared.record,
      reason: 'restore',
      stageAsset: f.prepared.stageAsset!,
    });
    const doc = new Y.Doc();
    Y.applyUpdate(doc, draft.document);
    expect(readDocumentV2(doc).layers[0]).toMatchObject({
      id: tombstone.id,
      createdBy: f.prepared.record.member!.id,
      deleted: false,
    });
    doc.destroy();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('preserves layer identities, ordering and retained metadata while staging a fresh empty history without uploading', async () => {
    const f = await roomV2Fixture();
    const previous = readDocumentV2(f.prepared.doc);
    const source = {
      ...f.source,
      layers: f.source.layers.map((layer, index) => ({
        ...layer,
        id: previous.layers[index].id,
        order: previous.layers[index].order,
      })),
    };
    const before = f.requests.length;
    const draft = await captureRoomGeneration({
      source,
      previous,
      record: f.prepared.record,
      reason: 'checkpoint',
      stageAsset: f.prepared.stageAsset!,
    });
    expect(draft).toMatchObject({ expectedEpoch: 1, expectedRevision: 1, reason: 'checkpoint' });
    const doc = new Y.Doc();
    Y.applyUpdate(doc, draft.document);
    const next = readDocumentV2(doc);
    expect(next.epoch).toBe(2);
    expect(next.layers).toEqual(previous.layers);
    expect(next.operations).toHaveLength(0);
    expect(f.requests).toHaveLength(before);
    expect(f.records.get(f.prepared.record.id)).toEqual(f.prepared.record);
    doc.destroy();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('represents identical white RGBA bytes at different resize geometries using different immutable IDs', async () => {
    const f = roomProjectFixture(2);
    f.source.width = 2;
    f.source.height = 3;
    f.source.layers[0].pixels = new Uint8ClampedArray(24).fill(255);
    const prepared = await createSharedRoom({
      ...f,
      name: 'White resize',
      identity: roomV2Identity,
      consent: true,
      documentVersion: 2,
    });
    const previous = readDocumentV2(prepared.doc);
    const source = { ...f.source, width: 3, height: 2, layers: [{ ...f.source.layers[0], id: previous.layers[0].id }] };
    const draft = await captureRoomGeneration({
      source,
      previous,
      record: prepared.record,
      reason: 'resize',
      stageAsset: prepared.stageAsset!,
    });
    const doc = new Y.Doc();
    Y.applyUpdate(doc, draft.document);
    const next = readDocumentV2(doc);
    expect(next.header).toEqual({ version: 1, width: 3, height: 2 });
    expect(next.layers[0].id).toBe(previous.layers[0].id);
    expect(next.layers[0].asset).not.toBe(previous.layers[0].asset);
    expect((await f.storage.asset(prepared.record.id, next.layers[0].asset!))!.bytes).toEqual(
      new Uint8Array(f.source.layers[0].pixels),
    );
    doc.destroy();
    prepared.dispose();
    f.doc.destroy();
  });
  it('refuses pending edits, changed checkpoint identity, and a non-owner checkpoint before any request', async () => {
    const f = await roomV2Fixture();
    const previous = readDocumentV2(f.prepared.doc);
    const source = { ...f.source, layers: [{ ...f.source.layers[0], id: previous.layers[0].id }] };
    const context = {
      source,
      previous,
      record: f.prepared.record,
      reason: 'checkpoint' as const,
      stageAsset: f.prepared.stageAsset!,
    };
    const before = f.requests.length;
    await expect(
      captureRoomGeneration({
        ...context,
        record: { ...context.record, pending: [{ id: crypto.randomUUID(), epoch: 1, update: new Uint8Array([0, 0]) }] },
      }),
    ).rejects.toMatchObject({ code: 'changed' });
    await expect(
      captureRoomGeneration({
        ...context,
        record: { ...context.record, member: { ...context.record.member!, role: 'editor' } },
      }),
    ).rejects.toMatchObject({ code: 'access' });
    await expect(
      captureRoomGeneration({
        ...context,
        source: { ...source, layers: [{ ...source.layers[0], id: 'f'.repeat(32) }] },
      }),
    ).rejects.toMatchObject({ code: 'changed' });
    expect(f.requests).toHaveLength(before);
    f.prepared.dispose();
    f.doc.destroy();
  });
});
