import * as Y from 'yjs';
import { documentV2Roots } from './document-v2-types';
import { v2Id, v2Layer, v2Operations, v2Peer } from './document-v2-fixture';
import { encodeRoomBytes } from './room-bytes';
import { paintedPatch } from './room-v3-queue-fixture';
import type { v3SessionServiceFixture } from './room-v3-session-service-fixture';

type Fixture = Awaited<ReturnType<typeof v3SessionServiceFixture>>;

function peerSave(f: Fixture, id: number, change: () => void) {
  f.peerEdit((revision) => {
    const vector = Y.encodeStateVector(f.doc);
    change();
    const update = encodeRoomBytes(Y.encodeStateAsUpdate(f.doc, vector));
    return { v: 1, type: 'update', id: v2Id(id), epoch: 1, revision: revision + 1, durable: true, update };
  });
}

/** Another person paints one pixel, and the service has saved it. */
export function peerStroke(f: Fixture, start: number, value: number, id: number) {
  const patch = paintedPatch(start, value);
  peerSave(f, id + 1, () =>
    v2Operations(f.doc).push([{ id: v2Id(id), author: v2Peer, epoch: 1, layerId: v2Layer, kind: 'patch', patch }]),
  );
}

/** Another person locks the layer. */
export const peerLock = (f: Fixture, id: number) =>
  peerSave(f, id, () => f.doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('locked', true));
