import type { ClientPoint } from './types.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { constrainViewport } from '../engine/viewport-geometry.js';

export function localPoint(event: ClientPoint) {
  const rect = surfaces.viewport.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

export function viewCenter() {
  return { x: view.viewportWidth / 2, y: view.viewportHeight / 2 };
}

export function constrainView() {
  // Keep a small part of the document reachable even after a long drag.
  const next = constrainViewport(
    { x: view.viewX, y: view.viewY },
    view.zoom,
    { width: view.viewportWidth, height: view.viewportHeight },
    surfaces.image,
  );
  view.viewX = next.x;
  view.viewY = next.y;
}
