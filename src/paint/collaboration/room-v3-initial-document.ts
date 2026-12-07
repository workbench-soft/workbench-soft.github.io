import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { readDocumentV2 } from './document-v2-read';
import { readDocumentV3, documentV3CorrectionRoot } from './document-v3-read';
import { initializeDocumentV3Corrections } from './document-v3-correction-command';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { captureRoomSourceV2 } from './room-project-source-v2';
import { stageSharedCorrections } from './shared-correction-codec';
import { SharedRoomFailure } from './room-api';
import type { V3ShareSource } from './room-v3-membership-types';
import type { CorrectionEntry } from './document-v3-correction-schema';
import type { StoredRoomAsset } from './room-storage-types';

function encodeInitial(doc: Y.Doc) {
  const snapshot = readDocumentV3(doc);
  if (snapshot.raster.epoch !== 1 || snapshot.raster.operations.length ||
      snapshot.raster.layers.some((layer) => layer.deleted))
    throw new SharedRoomFailure('operation');
  const bytes = Y.encodeStateAsUpdate(doc);
  if (bytes.length > limits.documentBytes) throw new SharedRoomFailure('limit');
  return bytes;
}

// Capture all recipes and raster bytes before any asynchronous hashing.
export async function captureRoomSourceV3(source: V3ShareSource, id: string, author: string) {
  const corrections = structuredClone(source.layers.map((layer) => layer.colorCorrection));
  const composition = structuredClone(source.compositionCorrection);
  const captured = await captureRoomSourceV2(source, id, author);
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, captured.document);
    const raster = readDocumentV2(doc);
    initializeDocumentV3Corrections(doc);
    const root = doc.getMap(documentV3CorrectionRoot);
    async function install(key: string, target: 'layer' | 'composition', value: NonNullable<typeof corrections[number]>) {
      const stack = await stageSharedCorrections(value, raster.header, target, async ({ ref, bytes }) => {
        const asset: StoredRoomAsset = {
          id: id + ':' + ref.asset, roomId: id, digest: ref.asset,
          kind: 'rgba', width: ref.width, height: ref.height, bytes,
        };
        if (!captured.assets.has(ref.asset)) captured.assets.set(ref.asset, asset);
      }, () => {});
      root.set(key, { id: crypto.randomUUID(), author, stack } satisfies CorrectionEntry);
    }
    for (const [index, layer] of raster.layers.entries()) {
      const correction = corrections[index];
      if (correction) await install('layer:' + layer.id, 'layer', correction);
    }
    if (composition) await install('composition', 'composition', composition);
    return { document: encodeInitial(doc), assets: captured.assets };
  } finally {
    doc.destroy();
  }
}

// Rebuild once with the authoritative owner, then persist these exact bytes.
export function bindInitialV3Author(bytes: Uint8Array, previous: string, owner: string) {
  const before = new Y.Doc(), next = new Y.Doc();
  try {
    Y.applyUpdate(before, bytes);
    const snapshot = readDocumentV3(before);
    if (snapshot.raster.layers.some((layer) => layer.createdBy !== previous) ||
        [...snapshot.entries.values()].some((entry) => entry.author !== previous || !entry.stack))
      throw new SharedRoomFailure('access');
    encodeInitial(before);
    if (previous === owner) return bytes;
    Y.applyUpdate(next, initialRoomDocumentV2(snapshot.raster.header,
      snapshot.raster.layers.map((layer) => ({ ...layer, createdBy: owner }))));
    initializeDocumentV3Corrections(next);
    const root = next.getMap(documentV3CorrectionRoot);
    for (const [key, entry] of snapshot.entries)
      root.set(key, { ...entry, author: owner });
    return encodeInitial(next);
  } finally {
    before.destroy();
    next.destroy();
  }
}
