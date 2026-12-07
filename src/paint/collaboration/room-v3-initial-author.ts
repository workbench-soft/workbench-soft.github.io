import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { readDocumentV3, documentV3CorrectionRoot } from './document-v3-read';
import { initializeDocumentV3Corrections } from './document-v3-correction-command';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { SharedRoomFailure } from './room-api';

export function encodeInitial(doc: Y.Doc) {
  const snapshot = readDocumentV3(doc);
  if (
    snapshot.raster.epoch !== 1 ||
    snapshot.raster.operations.length ||
    snapshot.raster.layers.some((layer) => layer.deleted)
  )
    throw new SharedRoomFailure('operation');
  const bytes = Y.encodeStateAsUpdate(doc);
  if (bytes.length > limits.documentBytes) throw new SharedRoomFailure('limit');
  return bytes;
}

// Rebuild once with the authoritative owner, then persist these exact bytes.
export function bindInitialV3Author(bytes: Uint8Array, previous: string, owner: string) {
  const before = new Y.Doc(),
    next = new Y.Doc();
  try {
    Y.applyUpdate(before, bytes);
    const snapshot = readDocumentV3(before);
    if (
      snapshot.raster.layers.some((layer) => layer.createdBy !== previous) ||
      [...snapshot.entries.values()].some((entry) => entry.author !== previous || !entry.stack)
    )
      throw new SharedRoomFailure('access');
    encodeInitial(before);
    if (previous === owner) return bytes;
    Y.applyUpdate(
      next,
      initialRoomDocumentV2(
        snapshot.raster.header,
        snapshot.raster.layers.map((layer) => ({ ...layer, createdBy: owner })),
      ),
    );
    initializeDocumentV3Corrections(next);
    const root = next.getMap(documentV3CorrectionRoot);
    for (const [key, entry] of snapshot.entries) root.set(key, { ...entry, author: owner });
    return encodeInitial(next);
  } finally {
    before.destroy();
    next.destroy();
  }
}
