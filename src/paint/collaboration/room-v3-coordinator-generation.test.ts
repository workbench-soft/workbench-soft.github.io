import { expect, it } from 'vitest';
import { coordinatorGenerationFixture } from './room-v3-coordinator-generation-fixture';

const selection = { epoch: 1, revision: 3, currentEpoch: 2, currentRevision: 4 };

it('routes an explicitly confirmed restore to V3 and reattaches the acknowledged generation', async () => {
  const f = await coordinatorGenerationFixture('editor');
  const { port } = f.coordinator;
  try {
    await port.resume!(f.record.id);
    expect(port.getSnapshot()).toMatchObject({
      role: 'editor',
      documentVersion: 3,
      epoch: 2,
      canReadGenerations: true,
      canReplaceGeneration: true,
      canCheckpoint: false,
    });
    expect(await port.generations!()).toEqual(f.listing);
    await expect(port.restoreGeneration!(1)).rejects.toMatchObject({ code: 'changed' });
    await expect(port.restoreGeneration!(1, { ...selection, currentRevision: 3 })).rejects.toMatchObject({
      code: 'changed',
    });
    f.busy(true);
    await expect(port.restoreGeneration!(1, selection)).rejects.toMatchObject({ code: 'changed' });
    f.busy(false);
    await expect(port.checkpoint!()).rejects.toMatchObject({ code: 'access' });
    await expect(port.retireGeneration!(1, selection)).rejects.toMatchObject({ code: 'access' });
    expect(f.requests).toEqual([]);
    expect(f.deletions).toEqual([]);
    await port.restoreGeneration!(1, selection);
    expect(port.getSnapshot()).toMatchObject({ role: 'editor', epoch: 3, canReplaceGeneration: true });
    expect(await f.storage.get(f.record.id)).toMatchObject({ epoch: 3, revision: 5 });
    expect(f.attachV3).toHaveBeenCalledTimes(2);
    const projection = f.attachV3.mock.calls.at(-1)![0];
    expect(projection.document.layers[0]!.colorCorrection).toEqual(f.local);
    expect(projection.raster.layers[0]!.pixels.slice(0, 4)).toEqual(Uint8ClampedArray.of(20, 21, 22, 255));
    expect(f.detach).toHaveBeenCalledTimes(1);
    expect(f.legacy.request).not.toHaveBeenCalled();
  } finally {
    await f.close();
  }
});

it('allows only the owner to retire the exact listed copy and leaves current artwork attached', async () => {
  const f = await coordinatorGenerationFixture('owner');
  const { port } = f.coordinator;
  try {
    await port.resume!(f.record.id);
    expect(port.getSnapshot()).toMatchObject({ canReadGenerations: true, canCheckpoint: true });
    await expect(port.retireGeneration!(1, { ...selection, revision: 2 })).rejects.toMatchObject({ code: 'changed' });
    expect(f.deletions).toEqual([]);
    await port.retireGeneration!(1, selection);
    expect(f.deletions).toEqual([
      { path: '/v1/rooms/' + f.record.room + '/generations/1', body: { expectedRevision: 4 } },
    ]);
    expect((await port.generations!()).retained).toEqual([]);
    expect(f.attachV3).toHaveBeenCalledTimes(1);
    expect(f.detach).not.toHaveBeenCalled();
  } finally {
    await f.close();
  }
});

it.each([true, false])('keeps a viewer read-only with version-management opt-in %s', async (enabled) => {
  const f = await coordinatorGenerationFixture('viewer', enabled);
  const { port } = f.coordinator;
  try {
    await port.resume!(f.record.id);
    expect(port.getSnapshot()).toMatchObject({
      canReadGenerations: enabled,
      canReplaceGeneration: false,
      canCheckpoint: false,
    });
    if (enabled) expect(await port.generations!()).toEqual(f.listing);
    else await expect(port.generations!()).rejects.toMatchObject({ code: 'operation' });
    await expect(port.restoreGeneration!(1, selection)).rejects.toThrow();
    await expect(port.retireGeneration!(1, selection)).rejects.toThrow();
    expect(f.requests).toEqual([]);
    expect(f.deletions).toEqual([]);
  } finally {
    await f.close();
  }
});
