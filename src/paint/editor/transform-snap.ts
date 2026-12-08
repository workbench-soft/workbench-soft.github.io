import type { TextMetadata } from '../engine/text-lifecycle.js';
import type { SnapTargets } from './transform-snap-types.js';
import type { TransformGesture } from './gesture-types.js';
import type { Point, Bounds, EditorGesture, DocumentSnapshot } from './types.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { shared } from './state-shared.js';
import { view } from './state-view.js';
import { advancedValue } from './properties.js';
import { activeLayer } from './document-state.js';
import { extractSelection } from './selection-lift.js';
import { prepareEdit, renderDocument, replaceActive } from './document-raster.js';
import { textCanvas } from './text-edit.js';
import { refreshTransformFrame } from './selection-preview.js';
import { say } from './tool-settings.js';
import { snapTargets, snapBounds } from '../../../public/paint/modules/smart-snap.js';
import { resolveTransformSnap } from '../engine/transform-snap.js';
import { updateLayerTransform } from '../engine/transform-update.js';
import { createTransformEditPreparation } from '../engine/transform-edit-preparation.js';
import { createRasterSurface } from '../engine/raster-surface.js';
import { documentState } from './document-capture.js';
import { makeCanvas } from './surfaces.js';

const prepareTransformEdit = createTransformEditPreparation({
  active: activeLayer,
  bounds: (canvas) => (surfaces.textBounds.get(canvas) ? null : surfaces.layerBounds.get(canvas)),
  hasRetainedSource: (canvas) => Boolean(surfaces.rasterTransforms.record(canvas)),
  snapshot: documentState,
  copy: prepareEdit,
  blank: () => createRasterSurface(makeCanvas, surfaces.image.width, surfaces.image.height, true).canvas,
  replace: (canvas) => replaceActive({ canvas }),
});

export function getSnapTargets(): SnapTargets {
  const objects: Bounds[] = [];
  for (const item of model.layers) {
    if (item.id === model.activeId || !item.visible || item.opacity <= 0) continue;
    const b = surfaces.layerBounds.get(item.canvas);
    if (b) objects.push(b);
  }
  return snapTargets(
    surfaces.image.width,
    surfaces.image.height,
    Number(advancedValue('snapMargin')) || 0,
    objects,
    surfaces.manualGuides.values(),
  );
}

export function applyTransformSnap(g: TransformGesture, next: Bounds, bypass: boolean) {
  return resolveTransformSnap(
    g,
    next,
    advancedValue('snapEnabled'),
    bypass,
    surfaces.image.width,
    surfaces.image.height,
    view.zoom,
    getSnapTargets,
    snapBounds,
  );
}

export function moveTransform(g: EditorGesture, p: Point, preserve: boolean, bypass = false) {
  if (g.kind !== 'transform') return;
  updateLayerTransform<DocumentSnapshot, TextMetadata>(g, p, preserve, bypass, {
    activeId: () => model.activeId,
    activeCanvas: () => activeLayer().canvas,
    context: () => model.ctx,
    zoom: view.zoom,
    width: surfaces.image.width,
    height: surfaces.image.height,
    snap: (bounds, bypass) => applyTransformSnap(g, bounds, bypass),
    guides: () => surfaces.alignment.guides(advancedValue('guidesEnabled') ? g.snapGuides : null, view.zoom),
    extract: () => extractSelection(true),
    prepareEdit: () => (shared.sharedEditor?.active ? prepareEdit() : prepareTransformEdit(g)),
    rasterTransforms: surfaces.rasterTransforms,
    replaceText: (text) => replaceActive({ canvas: textCanvas(text), text }),
    renderDocument,
    refreshFrame: refreshTransformFrame,
    say,
  });
}
