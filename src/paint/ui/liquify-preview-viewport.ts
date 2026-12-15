import { constrainViewport, fitViewportGeometry, measurePinch, zoomViewport } from '../engine/viewport-geometry.js';

type Size = { width: number; height: number };
type Point = { x: number; y: number };
type View = Point & { zoom: number };
type Touch = Point & { pointerId: number };
const valid = ({ width, height }: Size) => Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0;

// Image-space geometry only: the canvas backing store is never resized.
export function createLiquifyPreviewViewport(image: Size, render: (view: View) => void) {
  if (!valid(image)) throw new Error('Invalid preview dimensions.');
  let size: Size = { width: 0, height: 0 };
  let view: View = { x: 0, y: 0, zoom: 1 };
  let fitted = true;
  let previous: Touch[] = [];
  const center = () => ({ x: size.width / 2, y: size.height / 2 });
  function publish(next: View) {
    if (!valid(size)) return;
    view = { ...constrainViewport(next, next.zoom, size, image), zoom: next.zoom };
    render({ ...view });
  }
  function fit() {
    fitted = true;
    previous = [];
    if (valid(size)) publish(fitViewportGeometry(size, image, 0));
  }
  function resize(next: Size) {
    if (!valid(next) || (size.width === next.width && size.height === next.height)) return;
    const before = center();
    size = { ...next };
    previous = [];
    if (fitted) fit();
    else publish({ x: view.x + center().x - before.x, y: view.y + center().y - before.y, zoom: view.zoom });
  }
  function zoom(requested: number, from = center(), to = from) {
    if (!valid(size) || !Number.isFinite(requested)) return;
    const next = zoomViewport(view, view.zoom, requested, from, to);
    if (!next) return;
    fitted = false;
    publish(next);
  }
  function pan(dx: number, dy: number) {
    if (!valid(size) || !Number.isFinite(dx) || !Number.isFinite(dy) || (!dx && !dy)) return;
    fitted = false;
    publish({ ...view, x: view.x + dx, y: view.y + dy });
  }
  function navigate(points: readonly Touch[]) {
    const next = points
      .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
      .slice()
      .sort((a, b) => a.pointerId - b.pointerId)
      .slice(0, 2);
    const prior = previous;
    previous = next.map((point) => ({ ...point }));
    // Rebase when a finger arrives or leaves; never jump to its new center.
    if (!next.length || prior.length !== next.length || next.some((point, i) => point.pointerId !== prior[i].pointerId))
      return;
    if (next.length === 1) pan(next[0].x - prior[0].x, next[0].y - prior[0].y);
    else {
      const from = measurePinch(prior[0], prior[1]);
      const to = measurePinch(next[0], next[1]);
      zoom((view.zoom * to.distance) / from.distance, from.center, to.center);
    }
  }
  return {
    get state() {
      return { ...view };
    },
    fit,
    resize,
    zoom,
    pan,
    navigate,
  };
}
