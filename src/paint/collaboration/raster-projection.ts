import { unionRegion, type DirtyRegion } from '../engine/dirty-region';
import type { createSharedRasterDocument } from './shared-raster';

type Projection = { layerId: string; region: DirtyRegion; pixels: Uint8ClampedArray };

// The shared editor supplies immutable base pixels and a non-history render sink.
// Keep invalidations queued while a local preview is active, including remote undo.
export function createRasterProjection(
  raster: ReturnType<typeof createSharedRasterDocument>,
  width: number,
  height: number,
  readBase: (layerId: string, region: DirtyRegion) => Uint8ClampedArray,
  apply: (updates: readonly Projection[]) => void,
  busy: () => boolean,
  onError: (error: unknown) => void,
) {
  const pending = new Map<string, DirtyRegion>();
  let disposed = false;
  let flushing = false;

  function invalidate(layerId: string, region: DirtyRegion) {
    if (!disposed) pending.set(layerId, unionRegion(pending.get(layerId), region));
  }

  function flush() {
    if (disposed || flushing || busy() || !pending.size) return false;
    flushing = true;
    const batch = new Map(pending);
    pending.clear();
    try {
      const updates = Array.from(batch, ([layerId, region]) => ({
        layerId,
        region,
        pixels: raster.renderRegion(layerId, readBase(layerId, region), width, height, region),
      }));
      apply(updates);
      return true;
    } catch (error) {
      for (const [layerId, region] of batch) invalidate(layerId, region);
      onError(error);
      return false;
    } finally {
      flushing = false;
    }
  }

  const stop = raster.subscribeRegions(
    width,
    height,
    (regions) => {
      for (const [layerId, region] of regions) invalidate(layerId, region);
      flush();
    },
    onError,
  );

  return {
    // Call for newly loaded base layers, and flush again after a local gesture.
    invalidate,
    flush,
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      pending.clear();
    },
  };
}
