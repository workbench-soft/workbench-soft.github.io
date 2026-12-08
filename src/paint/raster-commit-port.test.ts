import { describe, expect, it, vi } from 'vitest';
import { getPaintPort } from './engine/paint-port-registry.js';
import { publishRasterCommits, type RasterCommit } from './engine/raster-commit-port.js';

function layer(bytes: number[], text: unknown = null) {
  const read = vi.fn(() => ({ data: Uint8ClampedArray.from(bytes) }));
  const canvas = { width: 4, height: 3, getContext: () => ({ getImageData: read }) } as unknown as HTMLCanvasElement;
  return { id: 1, layerKey: 'ink', canvas, read, text };
}
const region = { x: 1, y: 1, w: 2, h: 1 };

describe('Paint canonical raster commit publication', () => {
  it('avoids reads without subscribers and isolates the bytes and errors of each subscriber', () => {
    const target = new EventTarget();
    const error = new Error('Listener rejected');
    const report = vi.fn();
    const commit = publishRasterCommits(target, report);
    const before = layer(Array(8).fill(0), { value: 'Text' });
    const after = layer([1, 2, 3, 4, 5, 6, 7, 8]);
    commit('brush', before, after, region);
    expect(before.read).not.toHaveBeenCalled();
    expect(after.read).not.toHaveBeenCalled();
    const port = getPaintPort<{ subscribe(listener: (commit: RasterCommit) => void): () => unknown }>(
      target,
      'raster-commits',
    )!;
    const stopBad = port.subscribe((event) => {
      event.patch.runs[0].rgba.fill(0);
      throw error;
    });
    const receive = vi.fn();
    const stop = port.subscribe(receive);
    commit('brush', before, after, region);
    expect(report).toHaveBeenCalledExactlyOnceWith(error);
    expect(receive).toHaveBeenCalledExactlyOnceWith({
      kind: 'brush',
      layerId: 1,
      layerKey: 'ink',
      rasterizedText: true,
      patch: { pixelCount: 12, runs: [{ start: 5, rgba: Uint8Array.of(1, 2, 3, 4, 5, 6, 7, 8) }] },
    });
    expect(before.read).toHaveBeenCalledExactlyOnceWith(1, 1, 2, 1);
    commit('brush', before, before, region);
    commit('brush', before, after, { ...region, w: 0 });
    commit('brush', undefined, after, region);
    commit('brush', before, after);
    expect(receive).toHaveBeenCalledOnce();
    stopBad();
    stop();
    before.read.mockClear();
    after.read.mockClear();
    commit('brush', before, after, region);
    expect(before.read).not.toHaveBeenCalled();
    expect(after.read).not.toHaveBeenCalled();
  });
});
