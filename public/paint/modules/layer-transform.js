export function layerAtPoint(layers, x, y) {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || y < 0) return null;
  for (let i = layers.length - 1; i >= 0; i--) {
    const item = layers[i];
    const canvas = item.canvas;
    if (!item.visible || item.opacity <= 0 || x >= canvas.width || y >= canvas.height) continue;
    const alpha = canvas.getContext('2d').getImageData(x, y, 1, 1).data[3];
    if (alpha > 0) return item;
  }
  return null;
}

export function rotationDelta(bounds, start, end, snap) {
  const cx = bounds.x + bounds.w / 2;
  const cy = bounds.y + bounds.h / 2;
  const delta = Math.atan2(end.y - cy, end.x - cx) - Math.atan2(start.y - cy, start.x - cx);
  const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
  return snap ? Math.round(angle / (Math.PI / 12)) * (Math.PI / 12) : angle;
}

export function transformText(text, a, b, c, d, e, f) {
  const [m0, m1, m2, m3] = text.matrix || [text.sx, 0, 0, text.sy];
  return {
    ...text,
    x: a * text.x + c * text.y + e,
    y: b * text.x + d * text.y + f,
    matrix: [a * m0 + c * m1, b * m0 + d * m1, a * m2 + c * m3, b * m2 + d * m3],
  };
}

export function moveLayerBounds(bounds, dx, dy, width, height) {
  // Permit fully off-canvas positioning while bounding coordinates for safe recovery.
  const x = Math.max(-width - bounds.w, Math.min(width * 2, bounds.x + Math.round(dx)));
  const y = Math.max(-height - bounds.h, Math.min(height * 2, bounds.y + Math.round(dy)));
  return { ...bounds, x, y };
}

export function pickMoveLayer(layers, activeId, bounds, x, y, autoSelect = true, forcePick = false) {
  const active = layers.find((item) => item.id === activeId);
  if (!autoSelect && !forcePick) return active?.visible ? active : null;
  const hit = layerAtPoint(layers, x, y);
  if (forcePick || !active?.visible || active.locked || !bounds) return hit;
  const inside = x >= bounds.x && x < bounds.x + bounds.w && y >= bounds.y && y < bounds.y + bounds.h;
  // Transparent gaps within an existing transform frame belong to that selection,
  // unless a visible layer above it was explicitly hit.
  if (inside && (!hit || layers.indexOf(hit) <= layers.indexOf(active))) return active;
  return hit;
}
