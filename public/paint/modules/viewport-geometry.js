// Generated from src/paint/engine/viewport-geometry.ts. Do not edit directly.
export function constrainViewport(position, zoom, viewport, image) {
  const margin = Math.min(32, viewport.width / 2, viewport.height / 2);
  return {
    x: Math.max(margin - image.width * zoom, Math.min(viewport.width - margin, position.x)),
    y: Math.max(margin - image.height * zoom, Math.min(viewport.height - margin, position.y)),
  };
}

export function zoomViewport(position, zoom, requested, anchor, destination) {
  const next = Math.max(0.01, Math.min(8, requested));
  if (next === zoom && anchor.x === destination.x && anchor.y === destination.y) return null;
  const ratio = next / zoom;
  return {
    x: destination.x - (anchor.x - position.x) * ratio,
    y: destination.y - (anchor.y - position.y) * ratio,
    zoom: next,
  };
}

export function fitViewportGeometry(viewport, image, inset) {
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

export function imagePoint(point, position, zoom) {
  return { x: (point.x - position.x) / zoom, y: (point.y - position.y) / zoom };
}

export function measurePinch(a, b) {
  return {
    center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
  };
}
