import type { DirtyRegion } from '../engine/dirty-region';
import type { RoomDocument } from './room-project-types';
import type { StoredRoomAsset } from './room-storage-types';

export function createRoomBaseReader(document: RoomDocument, assets: Map<string, StoredRoomAsset>) {
  let active = true;
  const layers = new Map(document.layers.map((layer) => [layer.id, layer.asset]));
  const { width, height } = document.header;
  return {
    readBase(layerId: string, { x, y, w, h }: DirtyRegion) {
      if (!active || !layers.has(layerId)) throw new Error('Shared base is unavailable.');
      if (
        ![x, y, w, h].every(Number.isSafeInteger) ||
        x < 0 ||
        y < 0 ||
        w < 1 ||
        h < 1 ||
        x + w > width ||
        y + h > height
      )
        throw new RangeError('Invalid shared base region.');
      const result = new Uint8ClampedArray(w * h * 4);
      const digest = layers.get(layerId);
      if (digest === null) return result;
      const bytes = digest ? assets.get(digest)?.bytes : null;
      if (!bytes) throw new Error('Shared base is unavailable.');
      for (let row = 0; row < h; row++) {
        const offset = ((y + row) * width + x) * 4;
        result.set(bytes.subarray(offset, offset + w * 4), row * w * 4);
      }
      return result;
    },
    dispose() {
      active = false;
      layers.clear();
      assets.clear();
    },
  };
}
