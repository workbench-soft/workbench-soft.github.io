import type { ReadBackupAsset } from './room-backup-archive';
import type { BackupDocument } from './room-backup-document';
import { replayDocumentV2 } from './document-v2-replay';
import { sha256 } from './room-bytes';

/** What a person sees and can edit: size, layers, exact pixels and corrections. Authors and history are left out. */
export async function describeRoomPicture(document: BackupDocument, read: ReadBackupAsset) {
  const { header } = document.raster;
  if (document.version === 1) {
    const { layers } = document.raster;
    return { header, layers, operations: document.operations, corrections: [] };
  }
  const { layers } = await replayDocumentV2(document.raster, read);
  const live = new Set(layers.map((layer) => 'layer:' + layer.id));
  return {
    header,
    layers: await Promise.all(
      layers.map(async ({ pixels, originalPixels: _original, asset: _asset, ...layer }) => ({
        ...layer,
        pixels: await sha256(new Uint8Array(pixels)),
      })),
    ),
    operations: [],
    corrections: [...document.entries]
      .filter(([key, { stack }]) => stack && (key === 'composition' || live.has(key)))
      .map(([key, { id, stack }]) => ({ key, id, stack }))
      .sort((a, b) => a.key.localeCompare(b.key)),
  };
}

export async function requireSamePicture(
  before: Awaited<ReturnType<typeof describeRoomPicture>>,
  after: Awaited<ReturnType<typeof describeRoomPicture>>,
) {
  for (const part of ['header', 'layers', 'operations', 'corrections'] as const)
    if (JSON.stringify(before[part]) !== JSON.stringify(after[part]))
      throw new Error(`The restored room differs from the backup: ${part}.`);
}
