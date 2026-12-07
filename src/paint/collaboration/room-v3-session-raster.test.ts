import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { prepareRoomV3Raster } from './room-v3-prepare-raster';
import { readDocumentV3 } from './document-v3-read';
import { v2Id, v2Layer } from './document-v2-fixture';

it('persists a raster draft before sending and retries the exact bytes after a lost response', async () => {
  const f = await v3SessionServiceFixture();
  const identity = { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId };
  let session = await openRoomV3Session(f.options);
  const journal = await openRoomV3Journal(identity, f.options.journalName);
  try {
    await session.connect();
    await session.edit({ epoch: 1, revision: 1, target: { kind: 'layer', layerId: v2Layer }, correction: f.local });
    const history = await journal.history();
    const state = f.state(2);
    const input = {
      epoch: 1,
      revision: 2,
      layerId: v2Layer,
      patch: { pixelCount: 8, runs: [{ start: 2, rgba: Uint8Array.of(9, 8, 7, 255) }] },
    };
    const competing = prepareRoomV3Raster({ identity, state, input, id: v2Id(89), assertCurrent: () => {} });
    f.loseResponse();
    await expect(session.raster(input)).rejects.toMatchObject({ code: 'network' });
    const pending = await journal.read();
    expect(pending?.draft.version).toBe(2);
    expect(pending?.draft.commit).toEqual(JSON.parse(f.requests[1]!));
    expect(session.status()).toMatchObject({ phase: 'offline', pending: true });
    await expect(journal.enqueue(competing)).rejects.toMatchObject({ code: 'conflict' });
    await session.close();
    session = await openRoomV3Session(f.options);
    await session.connect();
    expect(f.requests).toEqual([f.requests[0], f.requests[1], f.requests[1]]);
    expect(f.receipts.size).toBe(2);
    expect(session.status()).toMatchObject({ phase: 'ready', revision: 3, pending: false, canUndo: true });
    expect(await journal.read()).toBeUndefined();
    expect(await journal.history()).toEqual(history);
    expect((await journal.checkpoint(1))?.revision).toBe(3);
    const snapshot = readDocumentV3(f.doc);
    expect(snapshot.raster.operations).toHaveLength(1);
    expect(snapshot.correction.layers[0]!.stack).toEqual(f.stack);
    const projection = vi.mocked(f.options.publish).mock.calls.at(-1)![0].document;
    expect(Array.from(projection.layers[0]!.pixels.slice(8, 12))).toEqual([9, 8, 7, 255]);
    await expect(session.raster(input)).rejects.toMatchObject({ code: 'conflict' });
    expect(await session.undo()).toBe(true);
    expect(f.requests).toHaveLength(4);
    expect(Array.from(vi.mocked(f.options.publish).mock.calls.at(-1)![0].document.layers[0]!.pixels.slice(8, 12))).toEqual([
      128, 128, 128, 128,
    ]);
  } finally {
    await session.close();
    journal.close();
    f.doc.destroy();
  }
});
