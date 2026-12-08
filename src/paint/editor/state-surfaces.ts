import type { createAlignmentOverlay } from '../../../public/paint/modules/alignment-overlay.js';
import type { createRasterTransformCache } from '../engine/raster-transform-source.js';
import type { createTextBoundsCache } from '../engine/text-bounds.js';
import type { createLayerBoundsCache } from '../engine/pixel-bounds.js';
import type { createManualGuides } from '../../../public/paint/modules/manual-guides.js';

// Initialized in dependency order by the editor entry point.
class SurfacesState {
  declare image: HTMLCanvasElement;
  declare displayCtx: CanvasRenderingContext2D;
  declare overlay: HTMLCanvasElement;
  declare oc: CanvasRenderingContext2D;
  declare stage: HTMLElement;
  declare viewport: HTMLElement;
  declare cloneCursor: HTMLDivElement;
  declare cloneAnchor: HTMLDivElement;
  declare axisCursor: HTMLDivElement;
  declare alignment: ReturnType<typeof createAlignmentOverlay>;
  declare rasterTransforms: ReturnType<typeof createRasterTransformCache<HTMLCanvasElement>>;
  declare textBounds: ReturnType<typeof createTextBoundsCache>;
  declare layerBounds: ReturnType<typeof createLayerBoundsCache>;
  declare manualGuides: ReturnType<typeof createManualGuides>;
  declare layer: HTMLCanvasElement;
  declare lc: CanvasRenderingContext2D;
  declare mask: HTMLCanvasElement;
  declare mc: CanvasRenderingContext2D;
  declare snapshot: HTMLCanvasElement;
  declare sc: CanvasRenderingContext2D;
  declare dab: HTMLCanvasElement;
}

export const surfaces = new SurfacesState();
