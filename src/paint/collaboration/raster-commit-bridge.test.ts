import * as Y from 'yjs';
import { describe, expect, it, vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { createCanvasRasterAdapter } from './canvas-raster-adapter';
import { connectRasterCommits } from './raster-commit-bridge';
import { createSharedMetadata } from './shared-metadata';
import { createSharedRasterDocument } from './shared-raster';

const id = '0123456789abcdef0123456789abcdef';

describe('Shared raster commit bridge', () => {
  it('accepts supported editor commits and rejects unsupported or revoked edits', () => {
    const doc = new Y.Doc();
    const target = new EventTarget();
    const metadata = createSharedMetadata(doc);
    metadata.initialize({ version: 1, width: 2, height: 2 });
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
    let role: 'editor' | 'viewer' = 'editor';
    const adapter = createCanvasRasterAdapter(metadata, raster, () => role);
    const rejected = vi.fn();
    const stop = connectRasterCommits(target, adapter, rejected);
    const commit = {
      kind: 'brush',
      layerKey: id,
      rasterizedText: false,
      patch: { pixelCount: 4, runs: [{ start: 2, rgba: new Uint8Array([200, 0, 0, 255]) }] },
    };
    let emit: (value: typeof commit) => void = () => {};
    const unsubscribe = vi.fn(() => {
      emit = () => {};
    });
    const unregister = registerPaintPort(target, 'raster-commits', {
      subscribe(listener: typeof emit) {
        emit = listener;
        return unsubscribe;
      },
    });
    emit(commit);
    expect(raster.render(id, new Uint8ClampedArray(16))[8]).toBe(200);
    emit({ ...commit, kind: 'clone' });
    emit({ ...commit, rasterizedText: true });
    emit({ ...commit, patch: { ...commit.patch, pixelCount: 8 } });
    role = 'viewer';
    emit(commit);
    expect(rejected).toHaveBeenCalledTimes(4);
    expect(doc.getArray('paint:raster:v1').length).toBe(1);
    stop();
    emit(commit);
    expect(unsubscribe).toHaveBeenCalledOnce();
    expect(rejected).toHaveBeenCalledTimes(4);
    unregister();
    raster.destroy();
    doc.destroy();
  });
});
