import { createRegionPatch } from '../../../public/paint/modules/collaboration-region.js';
import { validateLayerId } from './layer-metadata';
import type { createSharedMetadata } from './shared-metadata';
import type { createSharedRasterDocument } from './shared-raster';

type Region = { x: number; y: number; w: number; h: number };
type Surface = Pick<HTMLCanvasElement, 'width' | 'height' | 'getContext'>;
type Role = 'owner' | 'editor' | 'viewer';

// Only call after a complete gesture. Preview frames must never enter shared history.
export function createCanvasRasterAdapter(
  metadata: ReturnType<typeof createSharedMetadata>,
  raster: ReturnType<typeof createSharedRasterDocument>,
  role: () => Role,
) {
  function commit(layerKey: string, before: Surface, after: Surface, region: Region) {
    if (!['owner', 'editor'].includes(role())) throw new Error('Shared project is read-only.');
    const id = validateLayerId(layerKey);
    const state = metadata.snapshot();
    const layer = state.layers.find((item) => item.id === id);
    if (!layer || layer.locked || !layer.visible) throw new Error('Shared layer is not editable.');
    const header = state.header;
    if (
      !header ||
      [before, after].some((surface) => surface.width !== header.width || surface.height !== header.height)
    )
      throw new Error('Shared document dimensions changed.');
    const { x, y, w, h } = region;
    if (
      ![x, y, w, h].every(Number.isSafeInteger) ||
      x < 0 ||
      y < 0 ||
      w < 1 ||
      h < 1 ||
      x + w > header.width ||
      y + h > header.height
    )
      throw new RangeError('Invalid shared dirty region.');
    const previous = before.getContext('2d');
    const current = after.getContext('2d');
    if (!previous || !current) throw new Error('Canvas 2D context is unavailable.');
    const patch = createRegionPatch(
      previous.getImageData(x, y, w, h).data,
      current.getImageData(x, y, w, h).data,
      header.width,
      header.height,
      region,
    );
    raster.append(id, patch);
    return patch.runs.length > 0;
  }

  return { commit };
}
