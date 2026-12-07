import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import * as Y from 'yjs';
import { limits, serviceOrigin } from '../../../apps/paint/src/protocol';
import { openRoomV3Journal } from './room-v3-journal';
import { prepareRoomV3Raster } from './room-v3-prepare-raster';
import { prepareRoomV3Correction } from './room-v3-prepare-correction';
import { roomV3Fixture, identity as fixtureIdentity } from './room-v3-fixture';
import { v2Id, v2Layer } from './document-v2-fixture';
import { decodeRoomBytes } from './room-bytes';

it('shares the correction slot and retains a receipt until the real checkpoint contains its patch', async () => {
  const f = await roomV3Fixture();
  const identity = { origin: serviceOrigin, room: fixtureIdentity.room, memberId: fixtureIdentity.memberId };
  const journal = await openRoomV3Journal(identity, 'paint:raster:journal:' + crypto.randomUUID());
  try {
    f.edit(1);
    const state = f.state(2);
    const draft = prepareRoomV3Raster({
      identity,
      state,
      input: {
        epoch: 1,
        revision: 2,
        layerId: v2Layer,
        patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(1, 2, 3, 255) }] },
      },
      id: v2Id(91),
      assertCurrent: () => {},
    });
    const correction = (await prepareRoomV3Correction({
      identity,
      state,
      target: { kind: 'layer', layerId: v2Layer },
      correction: null,
      id: v2Id(92),
      stage: async () => {
        throw new Error('Unexpected asset');
      },
      assertCurrent: () => {},
    }))!;
    await expect(journal.enqueue({ ...draft, commit: { ...draft.commit, id: v2Id(93) } })).rejects.toThrow();
    await journal.enqueue(draft);
    await expect(journal.enqueue(correction.draft)).rejects.toMatchObject({ code: 'conflict' });
    const receipt = { id: draft.commit.id, epoch: 1, revision: 3 };
    await journal.acknowledge(receipt);
    await expect(journal.complete(receipt.id, receipt)).rejects.toMatchObject({ code: 'operation' });
    await journal.saveCheckpoint(f.state(3));
    await expect(journal.completeSaved(receipt.id)).rejects.toMatchObject({ code: 'operation' });
    expect((await journal.read())?.receipt).toEqual(receipt);
    Y.applyUpdate(f.doc, decodeRoomBytes(draft.commit.update, limits.updateBytes));
    await journal.saveCheckpoint(f.state(4));
    await journal.completeSaved(receipt.id);
    expect(await journal.read()).toBeUndefined();
  } finally {
    journal.close();
    f.doc.destroy();
  }
});
