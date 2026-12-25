import { expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { added, v3DocumentSession } from './room-v3-session-document-fixture';
import { readDocumentV3 } from './document-v3-read';
import { v2Id, v2Layer, v2Operations, v2Peer } from './document-v2-fixture';
import { encodeRoomBytes } from './room-bytes';

const text = { value: 'Hi', font: 'serif', size: 4, color: '#112233', x: 0, y: 0, sx: 1, sy: 1 };

async function setup() {
  const f = await v3DocumentSession();
  const { session } = f;
  const { width: w, height: h } = readDocumentV3(f.doc).raster.header;
  const pixels = () => {
    const { layers } = vi.mocked(f.options.publish).mock.calls.at(-1)![0].document;
    return Array.from({ length: 8 }, (_, index) => layers.find(({ id }) => id === v2Layer)!.pixels[index * 4]);
  };
  const result = (values: number[], object: object | null = null) => ({
    layerId: v2Layer,
    region: { x: 0, y: 0, w, h },
    pixels: new Uint8ClampedArray(values.flatMap((value) => [value, value, value, value])),
    object,
  });
  const draw = (start: number, value: number) =>
    session.raster({
      epoch: 1,
      revision: session.status().revision!,
      layerId: v2Layer,
      patch: { pixelCount: 8, runs: [{ start, rgba: new Uint8Array(4).fill(value) }] },
    });
  const peer = async (start: number) => {
    const revision = session.status().revision! + 1;
    f.peerEdit(() => {
      const vector = Y.encodeStateVector(f.doc);
      const patch = { pixelCount: 8, runs: [{ start, rgba: Uint8Array.of(9, 9, 9, 9) }] };
      v2Operations(f.doc).push([{ id: v2Id(80), author: v2Peer, epoch: 1, layerId: v2Layer, kind: 'patch', patch }]);
      const update = encodeRoomBytes(Y.encodeStateAsUpdate(f.doc, vector));
      return { v: 1, type: 'update', id: v2Id(81), epoch: 1, revision, durable: true, update };
    });
    await vi.waitFor(() => expect(session.status().revision).toBe(revision));
  };
  const operations = () => readDocumentV3(f.doc).raster.operations;
  const close = async () => {
    await session.close();
    f.doc.destroy();
  };
  return { ...f, result, pixels, draw, peer, operations, close };
}
const base = Array.from({ length: 8 }, () => 128);
const at = (values: Record<number, number>) => base.map((value, index) => values[index] ?? value);

it('stores a cropped result, and undoes and redoes it with the strokes under it', async () => {
  const f = await setup();
  try {
    await f.draw(1, 40);
    await f.edit('result', { results: [f.result(at({ 1: 50, 2: 60 }), { text })] });
    const [, saved] = f.operations();
    expect(saved).toMatchObject({ kind: 'result', rect: { w: 2, h: 1 }, object: { text } });
    const states = [base, at({ 1: 40 }), at({ 1: 50, 2: 60 })];
    for (let round = 0; round < 2; round++) {
      expect(await f.session.undo()).toBe(true);
      expect(f.pixels()).toEqual(states[1]);
      expect(await f.session.undo()).toBe(true);
      expect(f.pixels()).toEqual(states[0]);
      expect(f.session.status().canUndo).toBe(false);
      expect(await f.session.redo()).toBe(true);
      expect(await f.session.redo()).toBe(true);
      expect(f.pixels()).toEqual(states[2]);
      expect(f.operations().at(-1)).toMatchObject({ object: { text } });
    }
  } finally {
    await f.close();
  }
});

it('lifts pixels into a new layer as one step', async () => {
  const f = await setup();
  try {
    await f.edit('result', { add: [f.layer(added, 7)], results: [f.result(at({ 3: 0 }))] });
    expect(f.session.status().revision).toBe(2);
    expect([f.pixels(), f.shown().length]).toEqual([at({ 3: 0 }), 2]);
    await f.session.undo();
    expect([f.pixels(), f.shown().length]).toEqual([base, 1]);
    await f.session.redo();
    expect([f.pixels(), f.shown().length]).toEqual([at({ 3: 0 }), 2]);
  } finally {
    await f.close();
  }
});

it('keeps a result, and the own stroke under it, once a peer has painted on the layer', async () => {
  const f = await setup();
  try {
    await f.draw(1, 40);
    await f.edit('result', { results: [f.result(at({ 1: 50 }))] });
    await f.peer(6);
    expect(f.session.status().canUndo).toBe(false);
    expect(await f.session.undo()).toBe(false);
    expect(f.pixels()).toEqual(at({ 1: 50, 6: 9 }));
  } finally {
    await f.close();
  }
});
