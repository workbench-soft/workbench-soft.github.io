import type { CorrectionProjection } from './document-v3-projection';
import { isV3PlainRaster } from './document-v3-raster-append';
import type { RoomV3State } from './room-v3-state';

export function createV3EditorRasterTarget() {
  let current: { projection: CorrectionProjection; state: RoomV3State } | undefined;
  let projecting = false;
  return {
    shown: () => current?.projection.raster,
    layers: () => current?.projection.snapshot.raster.layers ?? [],
    allowed(layerId: string, revision: number) {
      if (projecting || !current || current.state.revision !== revision) return false;
      const raster = current.projection.snapshot.raster;
      const layer = raster.layers.find((item) => item.id === layerId);
      return (
        !!layer && !layer.deleted && layer.visible && !layer.locked && isV3PlainRaster(raster.objects.get(layerId))
      );
    },
    accept(projection: CorrectionProjection, state: RoomV3State) {
      current = { projection, state };
    },
    async project(task: () => Promise<void>) {
      projecting = true;
      try {
        await task();
      } finally {
        projecting = false;
      }
    },
  };
}
