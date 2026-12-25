import * as Y from 'yjs';
import type { ReadBackupAsset } from './room-backup-archive';
import type { BackupDocument } from './room-backup-document';
import { replayDocumentV2 } from './document-v2-replay';
import type { DocumentV2Layer } from './document-v2-types';
import { initializeDocumentV3Corrections } from './document-v3-correction-command';
import { correctionKeyTarget, documentV3CorrectionRoot } from './document-v3-read';
import { roomAssetIdentity } from './room-asset-identity';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { encodeRoomBytes } from './room-bytes';

type Versioned = Extract<BackupDocument, { version: 2 | 3 }>;

/**
 * A new room takes no history and no other author. Edited layers get their final
 * pixels, deleted layers go, and the corrections stay editable.
 */
export async function initialBackupDocument(
  { version, raster, entries }: Versioned,
  read: ReadBackupAsset,
  owner: string,
) {
  const { width, height } = raster.header;
  const rendered = await replayDocumentV2(raster, read);
  const pixels = new Map(rendered.layers.map((layer) => [layer.id, layer.pixels]));
  const edited = new Set(raster.operations.map((operation) => operation.layerId));
  const created = new Map<string, Uint8Array>();
  const layers: DocumentV2Layer[] = [];
  for (const layer of raster.layers) {
    if (layer.deleted) continue;
    let { asset } = layer;
    if (edited.has(layer.id)) {
      const bytes = new Uint8Array(pixels.get(layer.id)!);
      asset = (await roomAssetIdentity(bytes, { width, height, kind: 'rgba' }, 2)).digest;
      created.set(asset, bytes);
    }
    layers.push({ ...layer, asset, createdBy: owner, object: raster.objects.get(layer.id) ?? null });
  }
  const live = new Set(layers.map((layer) => layer.id));
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, initialRoomDocumentV2(raster.header, layers));
    if (version === 3) {
      initializeDocumentV3Corrections(doc);
      for (const [key, entry] of entries) {
        const target = correctionKeyTarget(key);
        if (entry.stack && (target.kind === 'composition' || live.has(target.layerId)))
          doc.getMap(documentV3CorrectionRoot).set(key, { ...structuredClone(entry), author: owner });
      }
    }
    return {
      update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
      read: async (digest: string) => created.get(digest) ?? read(digest),
    };
  } finally {
    doc.destroy();
  }
}
