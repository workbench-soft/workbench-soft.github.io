import type * as Y from 'yjs';
import { unionRegion, type DirtyRegion } from '../engine/dirty-region';
import { maxPixels, validateOperation, type Operation } from './shared-raster-operation';

export function createSharedRasterRegionSubscription(operations: Y.Array<Operation>) {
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

  return subscribeRegions;
}
