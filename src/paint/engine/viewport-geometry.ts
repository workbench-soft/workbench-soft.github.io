type Point = { x: number; y: number };
type Size = { width: number; height: number };

export function constrainViewport(position: Point, zoom: number, viewport: Size, image: Size): Point {
  const margin = Math.min(32, viewport.width / 2, viewport.height / 2);
  return {
    x: Math.max(margin - image.width * zoom, Math.min(viewport.width - margin, position.x)),
    y: Math.max(margin - image.height * zoom, Math.min(viewport.height - margin, position.y)),
  };
}

export function zoomViewport(position: Point, zoom: number, requested: number, anchor: Point, destination: Point) {
  const next = Math.max(0.01, Math.min(8, requested));
  if (next === zoom && anchor.x === destination.x && anchor.y === destination.y) return null;
  const ratio = next / zoom;
  return {
    x: destination.x - (anchor.x - position.x) * ratio,
    y: destination.y - (anchor.y - position.y) * ratio,
    zoom: next,
  };
}

export function fitViewportGeometry(viewport: Size, image: Size, inset: number) {
  const zoom = Math.max(
    0.01,
    Math.min(1, (viewport.width - 24 - inset) / image.width, (viewport.height - 24 - inset) / image.height),
  );
  return {
    x: (viewport.width + inset - image.width * zoom) / 2,
    y: (viewport.height + inset - image.height * zoom) / 2,
    zoom,
  };
}

export function imagePoint(point: Point, position: Point, zoom: number): Point {
  return { x: (point.x - position.x) / zoom, y: (point.y - position.y) / zoom };
}

export function measurePinch(a: Point, b: Point) {
  return {
    center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
  };
}
