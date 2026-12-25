import * as Y from 'yjs';
import { v2Id, v2Layer, v2Operations, v2Peer } from './document-v2-fixture';
import { encodeRoomBytes } from './room-bytes';
import { paintedPatch } from './room-v3-queue-fixture';
import type { v3SessionServiceFixture } from './room-v3-session-service-fixture';

/** Another person paints one pixel, and the service has saved it. */
export function peerStroke(
  f: Awaited<ReturnType<typeof v3SessionServiceFixture>>,
  start: number,
  value: number,
  id: number,
) {
  f.peerEdit((revision) => {
    const vector = Y.encodeStateVector(f.doc);
    const patch = paintedPatch(start, value);
    v2Operations(f.doc).push([{ id: v2Id(id), author: v2Peer, epoch: 1, layerId: v2Layer, kind: 'patch', patch }]);
    const update = encodeRoomBytes(Y.encodeStateAsUpdate(f.doc, vector));
    return { v: 1, type: 'update', id: v2Id(id + 1), epoch: 1, revision: revision + 1, durable: true, update };
  });
}
