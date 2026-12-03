import * as Y from 'yjs';
import { describe, expect, it, vi } from 'vitest';
import { createRasterProjection } from './raster-projection';
import { createSharedRasterDocument } from './shared-raster';

describe('Shared raster projection', () => {
  it('defers remote changes during a local preview and reconstructs removed pixels', () => {
    const doc = new Y.Doc();
    const remote = new Y.Doc();
    const raster = createSharedRasterDocument(doc);
    const peer = createSharedRasterDocument(remote);
    const sync = () => Y.applyUpdate(doc, Y.encodeStateAsUpdate(remote));
    let busy = true;
    const apply = vi.fn();
    const errors = vi.fn();
    const projection = createRasterProjection(
      raster,
      4,
      3,
      (_id, region) => new Uint8ClampedArray(region.w * region.h * 4).fill(10),
      apply,
      () => busy,
      errors,
    );
    peer.append('ink', { pixelCount: 12, runs: [{ start: 5, rgba: new Uint8Array([20, 0, 0, 255]) }] });
    sync();
    peer.append('ink', { pixelCount: 12, runs: [{ start: 6, rgba: new Uint8Array([30, 0, 0, 255]) }] });
    sync();
    expect(apply).not.toHaveBeenCalled();
    busy = false;
    expect(projection.flush()).toBe(true);
    expect(apply).toHaveBeenCalledWith([
      {
        layerId: 'ink',
        region: { x: 1, y: 1, w: 2, h: 1 },
        pixels: new Uint8ClampedArray([20, 0, 0, 255, 30, 0, 0, 255]),
      },
    ]);
    peer.undo();
    sync();
    expect(apply).toHaveBeenLastCalledWith([
      { layerId: 'ink', region: { x: 2, y: 1, w: 1, h: 1 }, pixels: new Uint8ClampedArray(4).fill(10) },
    ]);
    expect(raster.canUndo()).toBe(false);
    expect(errors).not.toHaveBeenCalled();
    projection.dispose();
    peer.redo();
    sync();
    expect(apply).toHaveBeenCalledTimes(2);
    raster.destroy();
    peer.destroy();
    doc.destroy();
    remote.destroy();
  });

  it('retains invalidations after a failed render until a successful retry', () => {
    const doc = new Y.Doc();
    const raster = createSharedRasterDocument(doc);
    const apply = vi.fn().mockImplementationOnce(() => {
      throw new Error('Surface unavailable');
    });
    const errors = vi.fn();
    const projection = createRasterProjection(
      raster,
      2,
      2,
      () => new Uint8ClampedArray(4),
      apply,
      () => false,
      errors,
    );
    raster.append('ink', { pixelCount: 4, runs: [{ start: 0, rgba: new Uint8Array([1, 2, 3, 255]) }] });
    expect(errors).toHaveBeenCalledOnce();
    expect(projection.flush()).toBe(true);
    expect(apply).toHaveBeenCalledTimes(2);
    expect(projection.flush()).toBe(false);
    projection.dispose();
    raster.destroy();
    doc.destroy();
  });
});
