import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { createSharedMetadata } from './shared-metadata';
import { createLayerId, layerCapacity, validateHeader, validateProperties } from './layer-metadata';
import { sha256 } from './room-bytes';
import { validateRoomDocument } from './room-load-document';
import type { ShareSource } from './share-source-types';
import type { StoredRoomAsset } from './room-storage-types';
import { captureRoomSourceV2 } from './room-project-source-v2';

export async function captureRoomSource(source: ShareSource, roomId: string, documentVersion: 1 | 2 = 1) {
  if (source.compositionCorrection || source.layers?.some((layer) => layer.colorCorrection))
    throw new SharedRoomFailure('operation');
  if (documentVersion === 2) return captureRoomSourceV2(source, roomId);
  const header = validateHeader({ version: 1, width: source.width, height: source.height });
  if (!Array.isArray(source.layers) || !source.layers.length || source.layers.length > layerCapacity(header))
    throw new SharedRoomFailure('limit');
  const layers = source.layers.map((layer) => {
    if (layer.object != null) throw new SharedRoomFailure('operation');
    const properties = validateProperties(layer);
    if (
      !(layer.pixels instanceof Uint8ClampedArray) ||
      layer.pixels.length !== header.width * header.height * 4 ||
      layer.pixels.length > limits.assetBytes
    )
      throw new SharedRoomFailure('limit');
    return { properties, pixels: new Uint8Array(layer.pixels) };
  });
  const doc = new Y.Doc();
  const assets = new Map<string, StoredRoomAsset>();
  try {
    const metadata = createSharedMetadata(doc);
    metadata.initialize(header);
    for (const [order, { properties, pixels }] of layers.entries()) {
      let digest: string | null = null;
      if (pixels.some((value) => value !== 0)) {
        digest = await sha256(pixels);
        if (!assets.has(digest))
          assets.set(digest, {
            id: roomId + ':' + digest,
            roomId,
            digest,
            width: header.width,
            height: header.height,
            bytes: pixels,
          });
      }
      metadata.add({ id: createLayerId(), ...properties, asset: digest, order });
    }
    validateRoomDocument(doc);
    return { document: Y.encodeStateAsUpdate(doc), assets };
  } finally {
    doc.destroy();
  }
}
