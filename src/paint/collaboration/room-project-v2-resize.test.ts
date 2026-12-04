import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedRoom, captureRoomGeneration } from './room-project';
import { roomProjectFixture } from './room-project-service-fixture';
import { roomV2Identity } from './room-project-v2-fixture';
import { readDocumentV2 } from './document-v2-read';

describe('immutable resize asset geometry', () => {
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
});
