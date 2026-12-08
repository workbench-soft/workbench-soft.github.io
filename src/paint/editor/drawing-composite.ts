import type { DrawingGesture } from './gesture-types.js';
import type { Point, Bounds } from './types.js';
import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { makeCanvas } from './surfaces.js';
import { say } from './tool-settings.js';
import { renderDocument } from './document-raster.js';
import { createStrokeCompositor } from '../engine/stroke-compositor.js';
import { publishRasterCommits } from '../../../public/paint/modules/raster-commit-port.js';
import { pressureSegments } from '../engine/stroke-pressure.js';
import { paintFeatheredSegment } from '../engine/brush-feather.js';
import { createCloneStamp } from '../engine/clone-stamp.js';

export function clearLayer() {
  surfaces.lc.clearRect(0, 0, surfaces.layer.width, surfaces.layer.height);
}

export function composite(
  before: HTMLCanvasElement | undefined,
  erase: boolean,
  opacity: number,
  region: Bounds | null = null,
) {
  if (!before) throw new Error('Drawing requires an original raster.');
  if (region && (!region.w || !region.h)) return;
  drawing.compositeStroke(model.ctx, before, erase, opacity, input.selected, region);
  renderDocument(region);
}

export function freehandStroke(a: Point, b: Point, g: DrawingGesture, pressure = g.pressure) {
  const feather = g.kind === 'brush' ? g.feather : 0;
  pressureSegments(a, b, g.width, g.pressure, pressure, (from, to, width) =>
    paintFeatheredSegment(surfaces.lc, from, to, width, g.color, feather),
  );
  g.pressure = pressure;
}

export function initializeDrawingComposite() {
  drawing.compositeStroke = createStrokeCompositor(makeCanvas, surfaces.layer, surfaces.mask);
  drawing.publishRasterCommit = publishRasterCommits(document, (error) =>
    say('Raster commit could not be delivered: ' + (error as Error).message),
  );
  ({ cloneDab: drawing.cloneDab, cloneLine: drawing.cloneLine } = createCloneStamp(
    surfaces.dab,
    surfaces.snapshot,
    surfaces.lc,
  ));
}
