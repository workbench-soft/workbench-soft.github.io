import { SharedRoomFailure } from './room-api';
import { createLayerId } from './layer-metadata';
import { roomAssetIdentity } from './room-asset-identity';
import { copyRoomSourceV2 } from './room-project-source-copy';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import type { DocumentV2Layer } from './document-v2-types';
import type { ShareSource } from './share-source-types';
import type { StoredRoomAsset } from './room-storage-types';

export type RoomSourceLayout = {
  epoch: number;
  identify: (
    layer: { id?: string; order?: number },
    order: number,
  ) => Pick<DocumentV2Layer, 'id' | 'order' | 'createdBy'>;
};
export async function captureRoomSourceV2(
  source: ShareSource,
  roomId: string,
  author: string = crypto.randomUUID(),
  layout?: RoomSourceLayout,
) {
  const captured = copyRoomSourceV2(source);
  const identities = captured.layers.map(
    (layer, order) => layout?.identify(layer, order) ?? { id: createLayerId(), order, createdBy: author },
  );
  const assets = new Map<string, StoredRoomAsset>();
  async function asset(bytes: Uint8Array, width: number, height: number) {
    const { digest } = await roomAssetIdentity(bytes, { kind: 'rgba', width, height }, 2);
    const previous = assets.get(digest);
    if (previous && (previous.width !== width || previous.height !== height)) throw new SharedRoomFailure('operation');
    if (!previous)
      assets.set(digest, { id: roomId + ':' + digest, roomId, digest, width, height, kind: 'rgba', bytes });
    return digest;
  }
  const layers: DocumentV2Layer[] = [];
  for (const [order, layer] of captured.layers.entries()) {
    const base = layer.pixels.some((byte) => byte !== 0)
      ? await asset(layer.pixels, captured.header.width, captured.header.height)
      : null;
    if (layer.original && layer.object?.originalRaster) {
      const original = layer.object.originalRaster;
      original.asset = await asset(layer.original, original.width, original.height);
    }
    layers.push({ ...identities[order]!, ...layer.properties, asset: base, deleted: false, object: layer.object });
  }
  return { document: initialRoomDocumentV2(captured.header, layers, layout?.epoch ?? 1), assets };
}
