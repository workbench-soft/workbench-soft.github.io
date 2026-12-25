import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { readDocumentV3 } from './document-v3-read';
import { v2Layer } from './document-v2-fixture';
import type { LayerFieldEdit } from './document-v3-layer-transition';

async function setup() {
  const f = await v3SessionServiceFixture();
  const session = await openRoomV3Session(f.options);
  await session.connect();
  const change = (field: LayerFieldEdit['field'], value: LayerFieldEdit['value'], target = session) =>
    target.layers({ epoch: 1, revision: target.status().revision!, fields: [{ layerId: v2Layer, field, value }] });
  const layer = () => readDocumentV3(f.doc).raster.layers[0]!;
  return { ...f, session, change, layer };
}

it('orders layer edits, strokes and corrections in one author history', async () => {
  const f = await setup();
  const { session, change, layer } = f;
  const pixel = () => vi.mocked(f.options.publish).mock.calls.at(-1)![0].document.layers[0]!.pixels[0];
  const patch = { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(10, 0, 0, 255) }] };
  try {
    await change('opacity', 0.5);
    await session.raster({ epoch: 1, revision: 2, layerId: v2Layer, patch });
    await change('opacity', 0.25);
    await session.edit({ epoch: 1, revision: 4, target: { kind: 'layer', layerId: v2Layer }, correction: f.local });
    await change('name', 'Sky');
    for (let round = 0; round < 2; round++) {
      await session.undo();
      expect(layer()).toMatchObject({ name: 'Ink', opacity: 0.25 });
      await session.undo();
      expect(readDocumentV3(f.doc).correction.layers).toHaveLength(0);
      await session.undo();
      expect([layer().opacity, pixel()]).toEqual([0.5, 10]);
      await session.undo();
      expect([layer().opacity, pixel()]).toEqual([0.5, 128]);
      await session.undo();
      expect([layer().opacity, session.status().canUndo]).toEqual([1, false]);
      for (let step = 0; step < 5; step++) expect(await session.redo()).toBe(true);
      expect(layer()).toMatchObject({ name: 'Sky', opacity: 0.25 });
      expect([pixel(), session.status().canRedo]).toEqual([10, false]);
    }
    await session.undo();
    await change('visible', false);
    expect(session.status().canRedo).toBe(false);
  } finally {
    await session.close();
    f.doc.destroy();
  }
});

it('keeps a layer edit through a lost reply and replays the exact request once', async () => {
  const f = await setup();
  const identity = { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId };
  const journal = await openRoomV3Journal(identity, f.options.journalName);
  let session = f.session;
  try {
    f.loseResponse();
    await expect(f.change('blend', 'multiply')).rejects.toMatchObject({ code: 'network' });
    expect((await journal.read())?.draft.version).toBe(3);
    await session.close();
    session = await openRoomV3Session(f.options);
    await session.connect();
    expect(f.requests).toEqual([f.requests[0], f.requests[0]]);
    expect(session.status()).toMatchObject({ phase: 'ready', revision: 2, pending: false, canUndo: true });
    expect(await journal.read()).toBeUndefined();
    expect(await session.undo()).toBe(true);
    expect(f.layer().blend).toBe('source-over');
  } finally {
    await session.close();
    journal.close();
    f.doc.destroy();
  }
});

it('refuses a no-op, a locked layer and an edit of an old revision before saving a draft', async () => {
  const f = await setup();
  try {
    await expect(f.change('opacity', 1)).rejects.toMatchObject({ code: 'conflict' });
    await f.change('locked', true);
    await expect(f.change('name', 'Other')).rejects.toMatchObject({ code: 'conflict' });
    const fields = [{ layerId: v2Layer, field: 'visible' as const, value: false }];
    await expect(f.session.layers({ epoch: 1, revision: 1, fields })).rejects.toMatchObject({ code: 'conflict' });
    expect(f.requests).toHaveLength(1);
    expect(f.session.status()).toMatchObject({ phase: 'ready', pending: false, canUndo: true });
  } finally {
    await f.session.close();
    f.doc.destroy();
  }
});
