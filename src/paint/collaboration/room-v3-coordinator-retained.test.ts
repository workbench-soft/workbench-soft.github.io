import { expect, it } from 'vitest';
import { coordinatorGenerationFixture } from './room-v3-coordinator-generation-fixture';
import { getEditorStatus } from './editor-status';
import { openRoomV3Journal } from './room-v3-journal';

const selection = { epoch: 1, revision: 3, currentEpoch: 2, currentRevision: 4 };

it.each(['viewer', 'editor', 'owner'] as const)(
  'opens historical artwork for %s without replacing the canonical checkpoint',
  async (role) => {
    const f = await coordinatorGenerationFixture(role);
    const { port } = f.coordinator;
    const status = getEditorStatus(f.target);
    const journal = await openRoomV3Journal(
      { origin: f.record.origin, room: f.record.room, memberId: f.record.member!.id },
      f.options.journalName,
    );
    try {
      await port.resume!(f.record.id);
      const checkpoint = await journal.latestCheckpoint();
      const histories = await journal.histories();
      const membership = await f.storage.get(f.record.id);
      expect(port.getSnapshot()).toMatchObject({ canOpenGeneration: true, epoch: 2, role });
      await expect(port.recoverGeneration!(1)).rejects.toMatchObject({ code: 'changed' });
      await expect(port.recoverGeneration!(1, { ...selection, revision: 2 })).rejects.toMatchObject({
        code: 'changed',
      });
      f.busy(true);
      await expect(port.recoverGeneration!(1, selection)).rejects.toMatchObject({ code: 'changed' });
      f.busy(false);
      expect(f.detach).not.toHaveBeenCalled();
      await port.recoverGeneration!(1, selection);
      expect(port.getSnapshot()).toMatchObject({
        mode: 'shared',
        role: 'viewer',
        epoch: 1,
        canOpenGeneration: false,
        canReadGenerations: false,
        canReplaceGeneration: false,
        canCheckpoint: false,
      });
      expect(status.getSnapshot()).toMatchObject({ historicalEpoch: 1, role: 'viewer', durable: false });
      const [projection, commands] = f.attachV3.mock.calls.at(-1)!;
      expect(projection.document.layers[0]!.colorCorrection).toEqual(f.local);
      expect(projection.raster.layers[0]!.pixels.slice(0, 4)).toEqual(Uint8ClampedArray.of(20, 21, 22, 255));
      expect(commands.access('brush').allowed).toBe(false);
      expect(commands.access('hand').allowed).toBe(true);
      expect(commands.correction).toBeUndefined();
      expect(commands.raster).toBeUndefined();
      expect(commands.canUndo()).toBe(false);
      await status.exportProject();
      expect(f.exportProject).toHaveBeenCalledTimes(1);
      await expect(port.restoreGeneration!(1, selection)).rejects.toThrow();
      expect(await journal.latestCheckpoint()).toEqual(checkpoint);
      expect(await journal.histories()).toEqual(histories);
      expect(await journal.readGeneration()).toBeUndefined();
      expect(await f.storage.get(f.record.id)).toEqual(membership);
      expect(f.requests).toEqual([]);
      expect(f.uploads).toEqual([]);
      expect(f.deletions).toEqual([]);
      await status.leave();
      expect(port.getSnapshot()?.mode).toBe('local');
      await port.resume!(f.record.id);
      expect(port.getSnapshot()).toMatchObject({ mode: 'shared', role, epoch: 2, canOpenGeneration: true });
      expect(f.attachV3).toHaveBeenCalledTimes(3);
      expect(f.detach).toHaveBeenCalledTimes(2);
      expect(status.getSnapshot()?.historicalEpoch).toBeUndefined();
      expect(await journal.latestCheckpoint()).toEqual(checkpoint);
      expect(f.legacy.request).not.toHaveBeenCalled();
    } finally {
      journal.close();
      await f.close();
    }
  },
);

it('does not detach the live editor when historical opening is disabled', async () => {
  const f = await coordinatorGenerationFixture('viewer', false);
  try {
    await f.coordinator.port.resume!(f.record.id);
    expect(f.coordinator.port.getSnapshot()?.canOpenGeneration).toBe(false);
    await expect(f.coordinator.port.recoverGeneration!(1, selection)).rejects.toMatchObject({ code: 'operation' });
    expect(f.detach).not.toHaveBeenCalled();
  } finally {
    await f.close();
  }
});
