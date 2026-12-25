import type { CorrectionProjection } from './document-v3-projection';
import { isV3PlainRaster } from './document-v3-raster-append';
import type { RoomV3State } from './room-v3-state';

function paintable({ snapshot: { raster } }: CorrectionProjection, layerId: string) {
  const layer = raster.layers.find((item) => item.id === layerId);
  return !!layer && !layer.deleted && layer.visible && !layer.locked && isV3PlainRaster(raster.objects.get(layerId));
}

export function createV3EditorRasterTarget() {
  let current: { projection: CorrectionProjection; state: RoomV3State } | undefined;
  let projecting = false;
  /** The layer of the last stroke that began. */
  let held: string | null = null;
  return {
    shown: () => current?.projection.raster,
    layers: () => current?.projection.snapshot.raster.layers ?? [],
    allowed(layerId: string, revision: number) {
      if (projecting || !current || current.state.revision !== revision) return false;
      if (!paintable(current.projection, layerId)) return false;
      held = layerId;
      return true;
    },
    accept(projection: CorrectionProjection, state: RoomV3State) {
      current = { projection, state };
    },
    /** The editor is idle, so no stroke is under way. */
    release: () => void (held = null),
    /** A stroke under way ends on the pixels it began on. A layer that is no longer free ends it now. */
    async strokeEnds(next: CorrectionProjection, busy: () => boolean, guard: () => void) {
      while (held && busy() && paintable(next, held)) {
        await new Promise((resolve) => setTimeout(resolve, 30));
        guard();
      }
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
