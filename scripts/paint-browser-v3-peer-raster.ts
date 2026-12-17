import * as Y from 'yjs';
import { v2Id, v2Layer, v2Operations, v2Peer } from '../src/paint/collaboration/document-v2-fixture';
import { encodeRoomBytes } from '../src/paint/collaboration/room-bytes';

export function addFixturePeerRaster(doc: Y.Doc, revision: number) {
  const id = v2Id(900);
  const vector = Y.encodeStateVector(doc);
  v2Operations(doc).push([
    {
      id,
      author: v2Peer,
      epoch: 1,
      layerId: v2Layer,
      kind: 'patch',
      patch: { pixelCount: 128, runs: [{ start: 0, rgba: Uint8Array.of(12, 32, 52, 255) }] },
    },
  ]);
  const update = encodeRoomBytes(Y.encodeStateAsUpdate(doc, vector));
  return { v: 1, type: 'update', id, epoch: 1, revision, durable: true, update };
}
