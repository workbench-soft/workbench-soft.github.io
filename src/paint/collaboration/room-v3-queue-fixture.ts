import 'fake-indexeddb/auto';
import { serviceOrigin } from '../../../apps/paint/src/protocol';
import { v2Id, v2Layer } from './document-v2-fixture';
import { identity as fixtureIdentity, roomV3Fixture } from './room-v3-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import type { NewQueuedStroke } from './room-v3-queue-types';

export const paintedPatch = (start: number, value: number) => ({
  pixelCount: 8,
  runs: [{ start, rgba: new Uint8Array(4).fill(value) }],
});

export const queuedStroke = (index: number, value = 10 + index, revision = 1): NewQueuedStroke => ({
  id: v2Id(700 + index),
  mode: 'edit',
  epoch: 1,
  revision,
  layerId: v2Layer,
  patch: paintedPatch(index, value),
  before: paintedPatch(index, 128),
});

export async function queueFixture() {
  const f = await roomV3Fixture();
  const identity = { origin: serviceOrigin, room: fixtureIdentity.room, memberId: fixtureIdentity.memberId };
  const name = 'paint:queue:' + crypto.randomUUID();
  const open = () => openRoomV3Journal(identity, name);
  return { ...f, identity, name, open };
}
