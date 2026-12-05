import type { ClientPoint } from './types.js';
import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { constrainView, flushView, localPoint, scheduleView, viewCenter } from './viewport-render.js';
import { advancedValue } from './advanced-values.js';
import { zoomViewport, fitViewportGeometry, imagePoint } from '../engine/viewport-geometry.js';
export { wheelNavigation } from './viewport-wheel.js';

export function setZoom(z: number, anchor = viewCenter(), destination = anchor) {
  if (input.gesture || (view.navigation.navigating && !view.navigation.pinch) || !Number.isFinite(z)) return;
  view.viewportMotion.stop();
  const next = zoomViewport({ x: view.viewX, y: view.viewY }, view.zoom, z, anchor, destination);
  if (!next) return;
  view.viewX = next.x;
  view.viewY = next.y;
  view.zoom = next.zoom;
  view.fitMode = false;
  constrainView();
  scheduleView();
}

export function panTo(x: number, y: number, immediate = false) {
  if (x === view.viewX && y === view.viewY) return;
  const previousX = view.viewX,
    previousY = view.viewY;
  view.viewX = x;
  view.viewY = y;
  constrainView();
  if (view.viewX === previousX && view.viewY === previousY) return;
  view.fitMode = false;
  if (immediate) flushView();
  else scheduleView();
}

export function actualSize() {
  if (input.gesture || input.touches.size) return;
  setZoom(1);
  view.fitMode = false;
}

export function fit() {
  view.viewportMotion.stop();
  view.viewportWidth = surfaces.viewport.clientWidth;
  view.viewportHeight = surfaces.viewport.clientHeight;
  const inset = advancedValue('rulersEnabled') ? 24 : 0;
  const next = fitViewportGeometry({ width: view.viewportWidth, height: view.viewportHeight }, surfaces.image, inset);
  view.zoom = next.zoom;
  view.viewX = next.x;
  view.viewY = next.y;
  view.fitMode = true;
  flushView();
}

export function point(e: ClientPoint) {
  return imagePoint(localPoint(e), { x: view.viewX, y: view.viewY }, view.zoom);
}

export function resizeViewport() {
  if (input.gesture || input.touches.size) return;
  const w = surfaces.viewport.clientWidth,
    h = surfaces.viewport.clientHeight;
  if (!w || !h || (w === view.viewportWidth && h === view.viewportHeight)) return;
  view.viewportMotion.stop();
  if (view.fitMode) fit();
  else {
    view.viewX += (w - view.viewportWidth) / 2;
    view.viewY += (h - view.viewportHeight) / 2;
    view.viewportWidth = w;
    view.viewportHeight = h;
    constrainView();
    scheduleView();
  }
}

export function initializeViewportNavigation() {
  new ResizeObserver(resizeViewport).observe(surfaces.viewport);
}
