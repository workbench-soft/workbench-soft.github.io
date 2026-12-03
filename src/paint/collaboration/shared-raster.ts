import * as Y from 'yjs';
import { replayRasterPatches, validateRasterPatch } from '../../../public/paint/modules/collaboration-raster.js';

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
export function createSharedRasterDocument(doc: Y.Doc) {
  const operations = doc.getArray<Operation>('paint:raster:v1');
  const origin = Symbol('local-raster-edit');
  const history = new Y.UndoManager(operations, { trackedOrigins: new Set([origin]), captureTimeout: 0 });

  function append(layerId: string, patch: RasterPatch) {
    validateOperation({ layerId, patch });
    if (!patch.runs.length) return;
    doc.transact(() => operations.push([{ layerId, patch: copyPatch(patch) }]), origin);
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

  function subscribe(listener: () => void) {
    operations.observe(listener);
    return () => operations.unobserve(listener);
  }

  return {
    append,
    render,
    renderRegion,
    subscribe,
    undo: () => history.undo(),
    redo: () => history.redo(),
    canUndo: () => history.canUndo(),
    canRedo: () => history.canRedo(),
    destroy: () => history.destroy(),
  };
}
