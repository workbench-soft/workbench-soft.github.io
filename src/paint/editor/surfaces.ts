import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { requiredElement, context2D } from './dom.js';
import { advancedValue } from './properties.js';
import { createAlignmentOverlay } from '../../../public/paint/modules/alignment-overlay.js';
import { createRasterTransformCache } from '../engine/raster-transform-source.js';
import { createTextBoundsCache } from '../engine/text-bounds.js';
import { createLayerBoundsCache, pixelBounds } from '../engine/pixel-bounds.js';
import { createManualGuides } from '../../../public/paint/modules/manual-guides.js';

export function retainedBounds(canvas: HTMLCanvasElement) {
  return surfaces.textBounds.get(canvas) || surfaces.rasterTransforms.bounds(canvas);
}

export function makeCanvas() {
  return document.createElement('canvas');
}

export function initializeSurfaces() {
  surfaces.image = requiredElement('image', HTMLCanvasElement);
  surfaces.displayCtx = context2D(surfaces.image);
  surfaces.overlay = requiredElement('overlay', HTMLCanvasElement);
  surfaces.oc = context2D(surfaces.overlay);
  surfaces.stage = requiredElement('stage', HTMLElement);
  surfaces.viewport = requiredElement('viewport', HTMLElement);
  surfaces.cloneCursor = requiredElement('cloneCursor', HTMLDivElement);
  surfaces.cloneAnchor = requiredElement('cloneAnchor', HTMLDivElement);
  surfaces.axisCursor = requiredElement('axisCursor', HTMLDivElement);
  surfaces.alignment = createAlignmentOverlay(surfaces.viewport, surfaces.stage);
  surfaces.rasterTransforms = createRasterTransformCache();
  surfaces.textBounds = createTextBoundsCache();
  surfaces.layerBounds = createLayerBoundsCache((canvas) => retainedBounds(canvas) || pixelBounds(canvas));
  surfaces.manualGuides = createManualGuides(surfaces.stage, surfaces.alignment, () => ({
    zoom: view.zoom,
    width: surfaces.image.width,
    height: surfaces.image.height,
    visible: advancedValue('guidesEnabled'),
    busy: !!input.gesture,
  }));
  surfaces.layer = makeCanvas();
  surfaces.lc = context2D(surfaces.layer, { willReadFrequently: true });
  surfaces.mask = makeCanvas();
  surfaces.mc = context2D(surfaces.mask);
  surfaces.snapshot = makeCanvas();
  surfaces.sc = context2D(surfaces.snapshot);
  surfaces.dab = makeCanvas();
}
