import * as Y from 'yjs';
import { unionRegion, type DirtyRegion } from '../engine/dirty-region';
import { replayRasterPatches, validateRasterPatch } from '../../../public/paint/modules/collaboration-raster.js';
import { createSharedHistory, type SharedHistory } from './shared-history';

export type RasterPatch = { pixelCount: number; runs: { start: number; rgba: Uint8Array }[] };
type Operation = { layerId: string; patch: RasterPatch };

const maxPixels = 8_000_000;

function validateOperation(operation: Operation) {
  if (!operation || typeof operation.layerId !== 'string' || !operation.layerId || operation.layerId.length > 128)
    throw new TypeError('Invalid shared layer ID.');
  const patch = operation.patch;
  if (!patch || patch.pixelCount > maxPixels) throw new RangeError('Invalid shared raster size.');
  validateRasterPatch(patch, patch.pixelCount);
}

function copyPatch(patch: RasterPatch): RasterPatch {
  return {
    pixelCount: patch.pixelCount,
    runs: patch.runs.map(({ start, rgba }) => ({ start, rgba: new Uint8Array(rgba) })),
  };
}

// Yjs owns ordering and convergence. The renderer owns pixels; the UI owns neither.
export function createSharedRasterDocument(doc: Y.Doc, sharedHistory?: SharedHistory) {
  if (sharedHistory && sharedHistory.doc !== doc) throw new Error('Shared history belongs to a different document.');
  const operations = doc.getArray<Operation>('paint:raster:v1');
  const history = sharedHistory ?? createSharedHistory(doc);

  function append(layerId: string, patch: RasterPatch) {
    validateOperation({ layerId, patch });
    if (!patch.runs.length) return;
    history.transact(() => operations.push([{ layerId, patch: copyPatch(patch) }]));
  }

  function render(layerId: string, base: Uint8ClampedArray) {
    const patches: RasterPatch[] = [];
    for (const operation of operations.toArray()) {
      validateOperation(operation);
      if (operation.layerId === layerId) patches.push(operation.patch);
    }
    return replayRasterPatches(base, patches) as Uint8ClampedArray;
  }

  // Replay a cropped immutable base, not the current displayed canvas. This also
  // reconstructs pixels when a remote or local undo removes an operation.
  function renderRegion(
    layerId: string,
    base: Uint8ClampedArray,
    width: number,
    height: number,
    region: { x: number; y: number; w: number; h: number },
  ) {
    const { x, y, w, h } = region;
    if (
      ![width, height, x, y, w, h].every(Number.isSafeInteger) ||
      width < 1 ||
      height < 1 ||
      width * height > maxPixels ||
      x < 0 ||
      y < 0 ||
      w < 1 ||
      h < 1 ||
      x + w > width ||
      y + h > height ||
      base.length !== w * h * 4
    )
      throw new RangeError('Invalid shared raster region.');
    const result = new Uint8ClampedArray(base);
    for (const operation of operations.toArray()) {
      validateOperation(operation);
      if (operation.layerId !== layerId) continue;
      if (operation.patch.pixelCount !== width * height) throw new RangeError('Patch does not match the raster.');
      for (const run of operation.patch.runs) {
        const end = run.start + run.rgba.length / 4;
        const firstRow = Math.max(y, Math.floor(run.start / width));
        const lastRow = Math.min(y + h - 1, Math.floor((end - 1) / width));
        for (let row = firstRow; row <= lastRow; row++) {
          const left = row * width + x;
          const start = Math.max(left, run.start);
          const stop = Math.min(left + w, end);
          if (start >= stop) continue;
          const offset = ((row - y) * w + start - left) * 4;
          result.set(run.rgba.subarray((start - run.start) * 4, (stop - run.start) * 4), offset);
        }
      }
    }
    return result;
  }

  // A Y.Array delta identifies insertions and deletions in the previous operation order.
  // Cache the previous list only while a consumer is attached; removed operations
  // must invalidate their former pixels just as inserted operations do.
  function subscribeRegions(
    width: number,
    height: number,
    listener: (regions: ReadonlyMap<string, DirtyRegion>) => void,
    onError?: (error: unknown) => void,
  ) {
    if (![width, height].every(Number.isSafeInteger) || width < 1 || height < 1 || width * height > maxPixels)
      throw new RangeError('Invalid shared raster dimensions.');
    let previous = operations.toArray();
    const observe = (event: Y.YArrayEvent<Operation>) => {
      const regions = new Map<string, DirtyRegion>();
      const add = (operation: Operation) => {
        validateOperation(operation);
        if (operation.patch.pixelCount !== width * height) throw new RangeError('Patch does not match the raster.');
        for (const run of operation.patch.runs) {
          const end = run.start + run.rgba.length / 4 - 1;
          const top = Math.floor(run.start / width);
          const bottom = Math.floor(end / width);
          const region =
            top === bottom
              ? { x: run.start % width, y: top, w: end - run.start + 1, h: 1 }
              : { x: 0, y: top, w: width, h: bottom - top + 1 };
          regions.set(operation.layerId, unionRegion(regions.get(operation.layerId), region));
        }
      };
      let offset = 0;
      const before = previous;
      previous = operations.toArray();
      for (const delta of event.changes.delta) {
        if (delta.retain) offset += delta.retain;
        if (delta.delete) {
          for (const operation of before.slice(offset, offset + delta.delete)) add(operation);
          offset += delta.delete;
        }
        if (Array.isArray(delta.insert)) for (const operation of delta.insert) add(operation as Operation);
      }
      if (regions.size) listener(regions);
    };
    const notify = (event: Y.YArrayEvent<Operation>) => {
      try {
        observe(event);
      } catch (error) {
        if (!onError) throw error;
        onError(error);
      }
    };
    operations.observe(notify);
    return () => operations.unobserve(notify);
  }

  function subscribe(listener: () => void) {
    operations.observe(listener);
    return () => operations.unobserve(listener);
  }

  return {
    append,
    render,
    renderRegion,
    subscribeRegions,
    subscribe,
    undo: () => history.undo(),
    redo: () => history.redo(),
    canUndo: () => history.canUndo(),
    canRedo: () => history.canRedo(),
    destroy: () => {
      if (!sharedHistory) history.destroy();
    },
  };
}
