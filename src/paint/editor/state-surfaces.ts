import type { createAlignmentOverlay } from '../../../public/paint/modules/alignment-overlay.js';
import type { createRasterTransformCache } from '../engine/raster-transform-source.js';
import type { createTextBoundsCache } from '../engine/text-bounds.js';
import type { createLayerBoundsCache } from '../engine/pixel-bounds.js';
import type { createManualGuides } from '../../../public/paint/modules/manual-guides.js';

// Initialized in dependency order by the editor entry point.
class SurfacesState {
  image!: HTMLCanvasElement;
  displayCtx!: CanvasRenderingContext2D;
  overlay!: HTMLCanvasElement;
  oc!: CanvasRenderingContext2D;
  stage!: HTMLElement;
  viewport!: HTMLElement;
  cloneCursor!: HTMLDivElement;
  cloneAnchor!: HTMLDivElement;
  axisCursor!: HTMLDivElement;
  alignment!: ReturnType<typeof createAlignmentOverlay>;
  rasterTransforms!: ReturnType<typeof createRasterTransformCache<HTMLCanvasElement>>;
  textBounds!: ReturnType<typeof createTextBoundsCache>;
  layerBounds!: ReturnType<typeof createLayerBoundsCache>;
  manualGuides!: ReturnType<typeof createManualGuides>;
  layer!: HTMLCanvasElement;
  lc!: CanvasRenderingContext2D;
  mask!: HTMLCanvasElement;
  mc!: CanvasRenderingContext2D;
  snapshot!: HTMLCanvasElement;
  sc!: CanvasRenderingContext2D;
  dab!: HTMLCanvasElement;
}

export const surfaces = new SurfacesState();
