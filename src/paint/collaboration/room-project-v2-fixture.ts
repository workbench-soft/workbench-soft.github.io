import * as Y from 'yjs';
import { createSharedRoom } from './room-project';
import { roomProjectFixture } from './room-project-service-fixture';
import { readDocumentV2 } from './document-v2-read';
import { replayDocumentV2 } from './document-v2-replay';
import { documentV2Roots, type DocumentV2Operation } from './document-v2-types';
import { roomAssetIdentity } from './room-asset-identity';
import type { PreparedRoom } from './room-project-types';

export const roomV2Identity = { name: 'Painter', color: '#123456' };
export async function roomV2Fixture() {
  const f = roomProjectFixture(2);
  f.source.layers[0].object = {
    text: {
      value: 'Editable',
      font: 'sans-serif',
      color: '#123456',
      x: -2,
      y: 3,
      sx: 1,
      sy: 1,
      size: 18,
      bold: true,
      italic: true,
    },
    objectLayer: true,
    objectSourceKey: 'private-source',
    objectOrigin: 'import',
    originalRaster: {
      width: 4,
      height: 2,
      bounds: { x: 0, y: 0, w: 4, h: 2 },
      matrix: [1, 0, 0, 1, -2, 0],
      pixels: new Uint8ClampedArray(32).fill(80),
    },
  };
  const prepared = await createSharedRoom({
    ...f,
    name: 'Rich artwork',
    identity: roomV2Identity,
    consent: true,
    documentVersion: 2,
  });
  return { ...f, prepared };
}
export async function roomV2Pixels(prepared: PreparedRoom) {
  return replayDocumentV2(readDocumentV2(prepared.doc), prepared.readAsset!);
}
export function roomV2Update(doc: Y.Doc, operation: DocumentV2Operation) {
  let update = new Uint8Array();
  const receive = (bytes: Uint8Array) => {
    update = new Uint8Array(bytes);
  };
  doc.on('update', receive);
  doc.getArray(documentV2Roots.raster).push([operation]);
  doc.off('update', receive);
  return update;
}
export function roomV2Patch(prepared: PreparedRoom): DocumentV2Operation {
  const snapshot = readDocumentV2(prepared.doc);
  return {
    id: crypto.randomUUID(),
    author: prepared.record.member!.id,
    epoch: snapshot.epoch,
    layerId: snapshot.layers[0].id,
    kind: 'patch',
    patch: {
      pixelCount: snapshot.header.width * snapshot.header.height,
      runs: [{ start: 0, rgba: new Uint8Array([255, 0, 0, 255]) }],
    },
  };
}
export async function roomV2Asset(
  f: ReturnType<typeof roomProjectFixture>,
  bytes: Uint8Array,
  width: number,
  height: number,
  kind: 'rgba' | 'mask' = 'rgba',
) {
  const { digest, contentHash } = await roomAssetIdentity(bytes, { width, height, kind }, 2);
  f.serverAssets.set(digest, { bytes: new Uint8Array(bytes), width, height, kind, contentHash });
  return digest;
}
