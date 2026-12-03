import * as Y from 'yjs';
import { describe, expect, it, vi } from 'vitest';
import { createCanvasRasterAdapter } from './canvas-raster-adapter';
import { createSharedMetadata } from './shared-metadata';
import { createSharedRasterDocument } from './shared-raster';

const id = '0123456789abcdef0123456789abcdef';
function surface(red: number) {
  const getImageData = vi.fn(() => ({ data: new Uint8ClampedArray([red, 0, 0, 255]) }));
  const canvas = { width: 4, height: 4, getContext: () => ({ getImageData }) };
  return { canvas: canvas as unknown as HTMLCanvasElement, getImageData };
}

describe('Shared Canvas raster adapter', () => {
  it('reads only the dirty region and transfers a completed gesture to another document', () => {
    const doc = new Y.Doc();
    const remote = new Y.Doc();
    const metadata = createSharedMetadata(doc);
    metadata.initialize({ version: 1, width: 4, height: 4 });
    metadata.add({
      id,
      name: 'Ink',
      visible: true,
      locked: false,
      opacity: 1,
      blend: 'source-over',
      asset: null,
      order: 0,
    });
    const raster = createSharedRasterDocument(doc);
    const peer = createSharedRasterDocument(remote);
    const adapter = createCanvasRasterAdapter(metadata, raster, () => 'editor');
    const before = surface(0);
    const after = surface(200);
    const region = { x: 2, y: 1, w: 1, h: 1 };
    expect(adapter.commit(id, before.canvas, after.canvas, region)).toBe(true);
    expect(before.getImageData).toHaveBeenCalledExactlyOnceWith(2, 1, 1, 1);
    expect(after.getImageData).toHaveBeenCalledExactlyOnceWith(2, 1, 1, 1);
    expect(adapter.commit(id, after.canvas, after.canvas, region)).toBe(false);
    const base = new Uint8ClampedArray(64);
    Y.applyUpdate(remote, Y.encodeStateAsUpdate(doc));
    expect(peer.render(id, base).slice(24, 28)).toEqual(new Uint8ClampedArray([200, 0, 0, 255]));
    expect(peer.render(id, base)).toEqual(raster.render(id, base));
    raster.undo();
    Y.applyUpdate(remote, Y.encodeStateAsUpdate(doc));
    expect(peer.render(id, base)).toEqual(base);
    const viewer = createCanvasRasterAdapter(metadata, raster, () => 'viewer');
    expect(() => viewer.commit(id, before.canvas, after.canvas, region)).toThrow('read-only');
    expect(() => adapter.commit(id, before.canvas, after.canvas, { ...region, x: 4 })).toThrow('dirty region');
    metadata.update(id, { locked: true });
    expect(() => adapter.commit(id, before.canvas, after.canvas, region)).toThrow('not editable');
    raster.destroy();
    peer.destroy();
    doc.destroy();
    remote.destroy();
  });
});
