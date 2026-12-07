import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { getEditorStatus } from './editor-status';
import { v2Layer, v2Id } from './document-v2-fixture';
import { localPatch, peerPatch, peerRaster, openRejectedCopy } from './room-v3-rejected-copy-fixture';

it('retains the exact rejected edit across reconnects, recovers its pixels and discards only that draft', async () => {
  const f = await v3SessionServiceFixture();
  const originalFetch = f.options.fetch!;
  let offline = false;
  f.options.fetch = async (input, init) => {
    if (offline) throw new Error('Offline before delivery');
    return originalFetch(input, init);
  };
  const identity = { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId };
  const journal = await openRoomV3Journal(identity, f.options.journalName);
  let session = await openRoomV3Session(f.options);
  const raster = (revision: number) => session.raster({ epoch: 1, revision, layerId: v2Layer, patch: localPatch });
  const pixels = () =>
    vi.mocked(f.options.publish).mock.calls.at(-1)![0].raster.layers[0]!.pixels.slice(0, 4);
  try {
    await session.connect();
    offline = true;
    await expect(raster(1)).rejects.toMatchObject({ code: 'network' });
    const original = (await journal.read())!;
    await expect(journal.discardRejected(original.draft.commit.id)).rejects.toMatchObject({ code: 'conflict' });
    await session.close();
    peerRaster(f);
    offline = false;
    session = await openRoomV3Session(f.options);
    await session.connect();
    expect(session.status()).toMatchObject({
      phase: 'ready',
      revision: 2,
      pending: true,
      rejected: true,
      error: 'conflict',
      canUndo: false,
    });
    expect((await journal.read())?.draft).toEqual(original.draft);
    expect(pixels()).toEqual(new Uint8ClampedArray(peerPatch.runs[0]!.rgba));
    expect(f.requests).toEqual([JSON.stringify(original.draft.commit)]);
    await expect(journal.discardRejected(v2Id(999))).rejects.toMatchObject({ code: 'conflict' });
    await session.close();
    session = await openRoomV3Session(f.options);
    await session.connect();
    expect(f.requests).toHaveLength(1);
    expect(session.status()).toMatchObject({ phase: 'ready', rejected: true, pending: true });
    await session.close();
    const copy = await openRejectedCopy(f);
    const port = getEditorStatus(copy.target);
    try {
      expect(port.getSnapshot()).toMatchObject({ role: 'viewer', error: 'rejected-copy', durable: false });
      const [projection, commands] = copy.attachV3.mock.calls[0]!;
      expect(projection.raster.layers[0]!.pixels.slice(0, 4)).toEqual(new Uint8ClampedArray(localPatch.runs[0]!.rgba));
      expect(commands.access('brush').allowed).toBe(false);
      expect(commands.canUndo()).toBe(false);
      port.exportProject();
      expect(copy.exportProject).toHaveBeenCalledOnce();
      const checkpoint = await journal.cachedCheckpoint(1);
      const history = await journal.histories();
      await port.discardRejected!();
      expect(copy.detach).toHaveBeenCalledOnce();
      expect(port.getSnapshot()).toBeNull();
      expect(await journal.read()).toBeUndefined();
      expect(await journal.cachedCheckpoint(1)).toEqual(checkpoint);
      expect(await journal.histories()).toEqual(history);
      expect(await copy.storage.get(copy.record.id)).toEqual(copy.record);
      await expect(port.discardRejected!()).rejects.toThrow();
    } finally {
      await copy.recovery.leave();
      copy.storage.close();
    }
    session = await openRoomV3Session(f.options);
    await session.connect();
    expect(session.status()).toMatchObject({ phase: 'ready', rejected: false, pending: false, error: null });
    expect(pixels()).toEqual(new Uint8ClampedArray(peerPatch.runs[0]!.rgba));
    expect(await raster(2)).toBe(true);
    expect(f.requests).toHaveLength(2);
    expect(session.status().canUndo).toBe(true);
  } finally {
    await session.close();
    journal.close();
    f.doc.destroy();
  }
});
