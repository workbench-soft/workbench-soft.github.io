import 'fake-indexeddb/auto';
import * as Y from 'yjs';
import { expect, it, vi } from 'vitest';
import { serviceOrigin } from '../../../apps/paint/src/protocol';
import { openRoomV3Journal } from './room-v3-journal';
import { prepareV3Checkpoint } from './room-v3-prepare-checkpoint';
import { prepareDocumentV3Projection } from './document-v3-projection';
import { prepareRoomV3Raster } from './room-v3-prepare-raster';
import { readDocumentV3 } from './document-v3-read';
import { decodeRoomBytes } from './room-bytes';
import { roomV3Fixture, identity as fixtureIdentity } from './room-v3-fixture';
import { v2Layer, v2Id } from './document-v2-fixture';

it('serializes checkpoint and ordinary drafts across tabs and requires an exact accepted receipt', async () => {
  const f = await roomV3Fixture();
  const identity = { origin: serviceOrigin, room: fixtureIdentity.room, memberId: fixtureIdentity.memberId! };
  const name = 'paint:v3:checkpoint:journal:' + crypto.randomUUID();
  const journal = await openRoomV3Journal(identity, name);
  const peer = await openRoomV3Journal(identity, name);
  const next = new Y.Doc();
  try {
    const state = { ...f.state(1), member: { ...f.state(1).member, role: 'owner' as const } };
    const signal = new AbortController().signal;
    const projection = await prepareDocumentV3Projection(readDocumentV3(f.doc), f.read, signal);
    const stage = vi.fn(async () => {
      throw new Error('Unchanged layer must not be staged');
    });
    const prepare = (id: string) =>
      prepareV3Checkpoint({ identity, state, projection, stage, id, assertCurrent: () => {} });
    await expect(
      prepareV3Checkpoint({ identity, state: f.state(1), projection, stage, id: v2Id(1), assertCurrent: () => {} }),
    ).rejects.toMatchObject({ code: 'access' });
    const draft = await prepare(v2Id(82));
    expect(stage).not.toHaveBeenCalled();
    await journal.saveCheckpoint(state);
    const raster = prepareRoomV3Raster({
      identity,
      state,
      id: v2Id(83),
      assertCurrent: () => {},
      input: {
        epoch: 1,
        revision: 1,
        layerId: v2Layer,
        patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(1, 2, 3, 255) }] },
      },
    });
    await journal.enqueue(raster);
    await expect(peer.enqueueGeneration(draft)).rejects.toMatchObject({ code: 'conflict' });
    await journal.forget();
    await journal.saveCheckpoint(state);
    await journal.enqueueGeneration(draft);
    await expect(peer.enqueue(raster)).rejects.toMatchObject({ code: 'conflict' });
    await expect(peer.enqueueGeneration(draft)).rejects.toMatchObject({ code: 'conflict' });
    const receipt = { id: draft.request.id, epoch: 2, revision: 2 };
    await expect(journal.acknowledgeGeneration({ ...receipt, id: v2Id(84) })).rejects.toMatchObject({
      code: 'operation',
    });
    Y.applyUpdate(next, decodeRoomBytes(draft.request.update, 524_288));
    const canonical = { ...state, epoch: 2, revision: 2, update: draft.request.update };
    await expect(peer.saveCheckpoint(canonical)).rejects.toMatchObject({ code: 'conflict' });
    expect(await peer.latestCheckpoint()).toEqual(state);
    expect((await peer.readGeneration())?.draft).toEqual(draft);
    await journal.acknowledgeGeneration(receipt);
    await expect(peer.saveCheckpoint({ ...canonical, update: state.update })).rejects.toMatchObject({
      code: 'generation',
    });
    expect(await peer.readGeneration()).toMatchObject({ receipt });
    await peer.saveCheckpoint(canonical);
    expect(await journal.readGeneration()).toBeUndefined();
    expect(await journal.latestCheckpoint()).toEqual(canonical);
    await expect(journal.enqueue(raster)).rejects.toMatchObject({ code: 'conflict' });
    await expect(journal.saveCheckpoint(state)).rejects.toMatchObject({ code: 'conflict' });
  } finally {
    next.destroy();
    journal.close();
    peer.close();
    f.doc.destroy();
  }
});
