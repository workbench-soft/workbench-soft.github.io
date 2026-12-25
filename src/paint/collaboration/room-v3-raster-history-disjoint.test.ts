import { expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { v2Id, v2Layer, v2Operations, v2Peer } from './document-v2-fixture';
import { encodeRoomBytes } from './room-bytes';

async function setup() {
  const f = await v3SessionServiceFixture();
  const session = await openRoomV3Session(f.options);
  await session.connect();
  const patch = (start: number, value: number, count = 1) => ({
    pixelCount: 8,
    runs: [{ start, rgba: new Uint8Array(count * 4).fill(value) }],
  });
  let peers = 0;
  return {
    session,
    draw: (start: number, value: number, count = 1) =>
      session.raster({
        epoch: 1,
        revision: session.status().revision!,
        layerId: v2Layer,
        patch: patch(start, value, count),
      }),
    async peer(start: number, value: number) {
      const revision = session.status().revision! + 1;
      f.peerEdit(() => {
        const vector = Y.encodeStateVector(f.doc);
        const id = v2Id(700 + peers++);
        const operation = { kind: 'patch' as const, id, author: v2Peer, epoch: 1, layerId: v2Layer };
        v2Operations(f.doc).push([{ ...operation, patch: patch(start, value) }]);
        const update = encodeRoomBytes(Y.encodeStateAsUpdate(f.doc, vector));
        return { v: 1, type: 'update', id, epoch: 1, revision, durable: true, update };
      });
      await vi.waitFor(() => expect(session.status().revision).toBe(revision));
    },
    pixels: () => {
      const { pixels } = vi.mocked(f.options.publish).mock.calls.at(-1)![0].document.layers[0]!;
      return Array.from({ length: 8 }, (_, index) => pixels[index * 4]);
    },
    async close() {
      await session.close();
      f.doc.destroy();
    },
  };
}

it('undoes and redoes own strokes around a peer stroke on other pixels', async () => {
  const f = await setup();
  try {
    await f.draw(0, 10);
    await f.draw(2, 20);
    await f.peer(5, 90);
    expect(await f.session.undo()).toBe(true);
    await f.peer(6, 91);
    expect(await f.session.undo()).toBe(true);
    expect(f.pixels()).toEqual([128, 128, 128, 128, 128, 90, 91, 128]);
    expect(await f.session.redo()).toBe(true);
    expect(await f.session.redo()).toBe(true);
    expect(f.pixels()).toEqual([10, 128, 20, 128, 128, 90, 91, 128]);
  } finally {
    await f.close();
  }
});

it('refuses an overlapped stroke and the own strokes under it, and keeps the others', async () => {
  const f = await setup();
  try {
    await f.draw(0, 10, 2);
    await f.draw(4, 40);
    await f.draw(1, 20, 2);
    await f.peer(2, 90);
    expect(await f.session.undo()).toBe(true);
    expect(f.pixels()).toEqual([10, 20, 90, 128, 128, 128, 128, 128]);
    expect(await f.session.undo()).toBe(false);
    expect(await f.session.redo()).toBe(true);
    expect(f.pixels()).toEqual([10, 20, 90, 128, 40, 128, 128, 128]);
  } finally {
    await f.close();
  }
});

it('refuses Redo of an undone stroke that a peer has painted over', async () => {
  const f = await setup();
  try {
    await f.draw(0, 10, 2);
    await f.draw(1, 20, 2);
    await f.session.undo();
    await f.session.undo();
    await f.peer(0, 90);
    expect(f.session.status()).toMatchObject({ canUndo: false, canRedo: false });
    expect(await f.session.redo()).toBe(false);
    expect(f.pixels().slice(0, 3)).toEqual([90, 128, 128]);
  } finally {
    await f.close();
  }
});
