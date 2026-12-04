import { resizeGeometry, type ResizeCorner } from '@workbench-soft/drawing-core';
import type { Bounds, Point } from './types.js';

export function isResizeCorner(value: string | undefined): value is ResizeCorner {
  return value === 'nw' || value === 'ne' || value === 'sw' || value === 'se';
}

export function resizeMask(bounds: Bounds, corner: string, delta: Point, proportional: boolean, centered: boolean) {
  if (!isResizeCorner(corner)) throw new Error('Choose a valid mask resize handle.');
  return resizeGeometry(bounds, corner, delta, proportional, centered);
}
