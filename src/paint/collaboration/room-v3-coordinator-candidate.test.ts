import { expect, it } from 'vitest';
import { coordinatorGenerationFixture } from './room-v3-coordinator-generation-fixture';
import { getEditorStatus } from './editor-status';
import { openRoomV3Journal } from './room-v3-journal';

const selection = { epoch: 1, revision: 3, currentEpoch: 2, currentRevision: 4 };

it('exports the original and unconfirmed replacement independently, then retries the exact saved request', async () => {
  const f = await coordinatorGenerationFixture('editor');
  const { port } = f.coordinator;
  const status = getEditorStatus(f.target);
  const journal = await openRoomV3Journal(
    { origin: f.record.origin, room: f.record.room, memberId: f.record.member!.id },
    f.options.journalName,
  );
  try {
    await port.resume!(f.record.id);
    const original = f.attachV3.mock.calls[0]![0];
    const checkpoint = await journal.latestCheckpoint();
    f.loseResponse();
    await expect(port.restoreGeneration!(1, selection)).rejects.toMatchObject({ code: 'network' });
    const pending = await journal.readGeneration();
    expect(pending?.draft.request.reason).toBe('restore');
    expect(pending?.receipt).toBeUndefined();
    await status.leave();
    const requests = [...f.networkRequests];
    const uploaded = [...f.uploads];
    expect(await port.recoveries!()).toMatchObject([
      {
        id: f.record.id,
        pendingOperations: 1,
        generationDraft: { reason: 'restore', retryable: true, discardable: false },
      },
      { id: f.legacy.record.id },
    ]);
    await expect(port.discardGenerationDraft!(f.record.id)).rejects.toThrow();
    await port.recover!(f.record.id);
    expect(f.attachV3.mock.calls.at(-1)![0].raster.layers[0]!.pixels).toEqual(original.raster.layers[0]!.pixels);
    await status.leave();
    await port.recoverGenerationDraft!(f.record.id);
    expect(status.getSnapshot()).toMatchObject({ role: 'viewer', replacementDraft: true, durable: false });
    const [projection, commands] = f.attachV3.mock.calls.at(-1)!;
    expect(projection.snapshot.raster.epoch).toBe(3);
    expect(projection.document.layers[0]!.colorCorrection).toEqual(f.local);
    expect(projection.raster.layers[0]!.pixels.slice(0, 4)).toEqual(Uint8ClampedArray.of(20, 21, 22, 255));
    expect(commands.access('brush').allowed).toBe(false);
    expect(commands.correction).toBeUndefined();
    expect(commands.canUndo()).toBe(false);
    await status.exportProject();
    expect(f.exportProject).toHaveBeenCalledTimes(1);
    await status.leave();
    expect(f.networkRequests).toEqual(requests);
    expect(await journal.latestCheckpoint()).toEqual(checkpoint);
    expect(await journal.readGeneration()).toEqual(pending);
    await port.retryGeneration!(f.record.id);
    expect(f.requests).toEqual([f.requests[0], f.requests[0]]);
    expect(f.uploads).toEqual(uploaded);
    expect(await journal.readGeneration()).toBeUndefined();
    expect(port.getSnapshot()).toMatchObject({ epoch: 3, role: 'editor', canReplaceGeneration: true });
    expect(await f.storage.get(f.record.id)).toMatchObject({ epoch: 3, revision: 5 });
    expect(status.getSnapshot()?.replacementDraft).toBeUndefined();
  } finally {
    journal.close();
    await f.close();
  }
});

it('does not open or retry a missing replacement candidate', async () => {
  const f = await coordinatorGenerationFixture('owner');
  try {
    const { port } = f.coordinator;
    await expect(port.recoverGenerationDraft!(f.record.id)).rejects.toMatchObject({ code: 'operation' });
    await expect(port.retryGeneration!(f.record.id)).rejects.toMatchObject({ code: 'operation' });
    expect(f.networkRequests).toEqual([]);
    expect(f.attachV3).not.toHaveBeenCalled();
  } finally {
    await f.close();
  }
});
