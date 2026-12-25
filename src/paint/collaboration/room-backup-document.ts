import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import type { DocumentV2AssetRef } from './document-v2-types';
import { readDocumentV3, type CorrectionEntry } from './document-v3-read';
import { decodeRoomBytes } from './room-bytes';
import { validateRoomDocument } from './room-load-document';
import type { RoomDocument } from './room-project-types';

export type BackupVersion = 1 | 2 | 3;
export type BackupAsset = DocumentV2AssetRef & { digest: string };
export type BackupDocument =
  | { version: 1; raster: RoomDocument; operations: unknown[] }
  | {
      version: 2 | 3;
      raster: DocumentV2Snapshot;
      entries: ReadonlyMap<string, CorrectionEntry>;
      assets: ReadonlyMap<string, DocumentV2AssetRef>;
    };

/** Reads a stored room document with the same strict readers that the editor uses. */
export function readBackupDocument(update: string, version: BackupVersion): BackupDocument {
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, decodeRoomBytes(update, limits.documentBytes));
    if (version === 1)
      return { version, raster: validateRoomDocument(doc), operations: doc.getArray('paint:raster:v1').toArray() };
    if (version === 3) return { ...readDocumentV3(doc), version };
    const raster = readDocumentV2(doc);
    return { version, raster, entries: new Map(), assets: raster.assets };
  } finally {
    doc.destroy();
  }
}

/** Every picture and mask the document names, history and corrections included. */
export function backupAssets(document: BackupDocument): BackupAsset[] {
  const { width, height } = document.raster.header;
  const assets: Iterable<[string, DocumentV2AssetRef]> =
    document.version === 1
      ? [...document.raster.assets].map((digest) => [digest, { width, height, kind: 'rgba' }])
      : document.assets;
  return [...assets]
    .map(([digest, { kind, width, height }]) => ({ digest, kind, width, height }))
    .sort((a, b) => a.digest.localeCompare(b.digest));
}
