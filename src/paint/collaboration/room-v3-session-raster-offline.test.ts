import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { v2Layer } from './document-v2-fixture';

it('journals a completed raster gesture even when the first network request cannot reach the service', async () => {
  const f = await v3SessionServiceFixture();
  const originalFetch = f.options.fetch!;
  const failed: { path: string; body: string }[] = [];
  let offline = false;
  f.options.fetch = async (input, init) => {
    const path = new URL(String(input)).pathname;
    if (offline) {
      failed.push({ path, body: String(init?.body) });
      throw new Error('Offline before sending');
    }
    return originalFetch(input, init);
  };
  const identity = { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId };
  const journal = await openRoomV3Journal(identity, f.options.journalName);
  let session = await openRoomV3Session(f.options);
  try {
    await session.connect();
    offline = true;
    await expect(
      session.raster({
        epoch: 1,
        revision: 1,
        layerId: v2Layer,
        patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(1, 2, 3, 255) }] },
      }),
    ).rejects.toMatchObject({ code: 'network' });
    expect(failed).toHaveLength(1);
    expect(failed[0]!.path.endsWith('/commits')).toBe(true);
    const pending = await journal.read();
    expect(pending?.draft.commit).toEqual(JSON.parse(failed[0]!.body));
    expect(pending?.receipt).toBeUndefined();
    expect(pending?.rejected).toBeUndefined();
    await expect(journal.discardRejected(pending!.draft.commit.id)).rejects.toMatchObject({ code: 'conflict' });
    expect(session.status()).toMatchObject({ phase: 'offline', pending: true, revision: 1 });
    expect(f.requests).toHaveLength(0);
    await session.close();
    offline = false;
    session = await openRoomV3Session(f.options);
    await session.connect();
    expect(f.requests).toEqual([failed[0]!.body]);
    expect(session.status()).toMatchObject({ phase: 'ready', pending: false, revision: 2, canUndo: true });
    const projection = vi.mocked(f.options.publish).mock.calls.at(-1)![0];
    expect(projection.raster.layers[0]!.pixels.slice(0, 4)).toEqual(Uint8ClampedArray.of(1, 2, 3, 255));
    expect(await journal.read()).toBeUndefined();
  } finally {
    await session.close();
    journal.close();
    f.doc.destroy();
  }
});
