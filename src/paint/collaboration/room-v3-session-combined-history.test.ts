import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { readDocumentV3 } from './document-v3-read';
import { v2Layer } from './document-v2-fixture';

it('orders successive raw patches and corrections together, including overlapping strokes and reopen', async () => {
  const f = await v3SessionServiceFixture();
  let session = await openRoomV3Session(f.options);
  const pixels = () =>
    Array.from(vi.mocked(f.options.publish).mock.calls.at(-1)![0].document.layers[0]!.pixels.slice(0, 4));
  const correct = () => readDocumentV3(f.doc).correction.layers[0]?.stack;
  const raster = (color: number) =>
    session.raster({
      epoch: 1,
      revision: session.status().revision!,
      layerId: v2Layer,
      patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(color, 0, 0, 255) }] },
    });
  try {
    await session.connect();
    expect(await raster(10)).toBe(true);
    await session.edit({ epoch: 1, revision: 2, target: { kind: 'layer', layerId: v2Layer }, correction: f.local });
    expect(await raster(20)).toBe(true);
    expect(await raster(20)).toBe(false);
    expect(pixels()).toEqual([20, 0, 0, 255]);
    expect(correct()).toEqual(f.stack);
    await session.close();
    session = await openRoomV3Session(f.options);
    await session.connect();
    expect(session.status()).toMatchObject({ revision: 4, canUndo: true, canRedo: false });
    expect(await session.undo()).toBe(true);
    expect(pixels()).toEqual([10, 0, 0, 255]);
    expect(correct()).toEqual(f.stack);
    expect(await session.undo()).toBe(true);
    expect(correct()).toBeUndefined();
    expect(pixels()).toEqual([10, 0, 0, 255]);
    expect(await session.undo()).toBe(true);
    expect(pixels()).toEqual([128, 128, 128, 128]);
    expect(await session.undo()).toBe(false);
    expect(await session.redo()).toBe(true);
    expect(pixels()).toEqual([10, 0, 0, 255]);
    expect(await session.redo()).toBe(true);
    expect(correct()).toEqual(f.stack);
    expect(await session.redo()).toBe(true);
    expect(pixels()).toEqual([20, 0, 0, 255]);
    expect(await session.redo()).toBe(false);
    expect(await session.undo()).toBe(true);
    expect(await session.undo()).toBe(true);
    expect(session.status().canRedo).toBe(true);
    expect(await raster(30)).toBe(true);
    expect(await session.redo()).toBe(false);
    expect(pixels()).toEqual([30, 0, 0, 255]);
    expect(correct()).toBeUndefined();
    expect(await session.undo()).toBe(true);
    expect(pixels()).toEqual([10, 0, 0, 255]);
    expect(await session.undo()).toBe(true);
    expect(pixels()).toEqual([128, 128, 128, 128]);
  } finally {
    await session.close();
    f.doc.destroy();
  }
});
