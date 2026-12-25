import { expect, vi } from 'vitest';
import * as Y from 'yjs';
import { v3DocumentSession } from './room-v3-session-document-fixture';
import { readDocumentV3 } from './document-v3-read';
import { v2Id, v2Layer, v2Operations, v2Peer } from './document-v2-fixture';
import { encodeRoomBytes } from './room-bytes';

export async function v3ResultSession() {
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
