import { expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { v2Id, v2Layer, v2Peer, v2Operations } from './document-v2-fixture';
import { encodeRoomBytes } from './room-bytes';

it('does not undo a raster chain across even an identical peer write on the same layer', async () => {
  const f = await v3SessionServiceFixture();
  const session = await openRoomV3Session(f.options);
  const patch = { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(9, 8, 7, 255) }] };
  const pixels = () =>
    Array.from(vi.mocked(f.options.publish).mock.calls.at(-1)![0].document.layers[0]!.pixels.slice(0, 4));
  try {
    await session.connect();
    await session.raster({ epoch: 1, revision: 1, layerId: v2Layer, patch });
    expect(session.status().canUndo).toBe(true);
    f.peerEdit((revision) => {
      const vector = Y.encodeStateVector(f.doc);
      v2Operations(f.doc).push([{ kind: 'patch', id: v2Id(601), author: v2Peer, epoch: 1, layerId: v2Layer, patch }]);
      return {
        v: 1,
        type: 'update',
        id: v2Id(601),
        epoch: 1,
        revision: revision + 1,
        durable: true,
        update: encodeRoomBytes(Y.encodeStateAsUpdate(f.doc, vector)),
      };
    });
    await vi.waitFor(() => expect(session.status()).toMatchObject({ revision: 3, canUndo: false }));
    expect(await session.undo()).toBe(false);
    expect(f.requests).toHaveLength(1);
    expect(pixels()).toEqual([9, 8, 7, 255]);
    const next = { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(5, 4, 3, 255) }] };
    await session.raster({ epoch: 1, revision: 3, layerId: v2Layer, patch: next });
    expect(await session.undo()).toBe(true);
    expect(pixels()).toEqual([9, 8, 7, 255]);
    expect(await session.undo()).toBe(false);
  } finally {
    await session.close();
    f.doc.destroy();
  }
});
