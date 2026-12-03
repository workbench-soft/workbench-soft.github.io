// Grow a bounded support mask from the selected core at native image resolution.
// Keep the nearest core pixel for estimating fringe opacity, not for copying background.
export function edgeSupport(coverage, w, h, radius) {
  const n = w * h;
  const nearest = new Int32Array(n).fill(-1);
  const distance = new Uint8Array(n);
  const queue = new Int32Array(n);
  let end = 0;
  for (let i = 0; i < n; i++) {
    if (coverage[i * 4 + 3] < 128) continue;
    nearest[i] = i;
    queue[end++] = i;
  }
  if (!end) {
    for (let i = 0; i < n; i++) {
      if (!coverage[i * 4 + 3]) continue;
      nearest[i] = i;
      queue[end++] = i;
    }
  }
  for (let head = 0; head < end; head++) {
    const i = queue[head];
    if (distance[i] >= radius) continue;
    const x = i % w;
    const y = Math.floor(i / w);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const j = ny * w + nx;
        if (nearest[j] !== -1) continue;
        nearest[j] = nearest[i];
        distance[j] = distance[i] + 1;
        queue[end++] = j;
      }
    }
  }
  return nearest;
}

export function edgeBounds(bounds, width, height) {
  const radius = Math.min(12, Math.max(3, Math.ceil((2 * Math.max(width, height)) / 1024)));
  const x = Math.max(0, bounds.x - radius);
  const y = Math.max(0, bounds.y - radius);
  return {
    radius,
    bounds: {
      x,
      y,
      w: Math.min(width, bounds.x + bounds.w + radius) - x,
      h: Math.min(height, bounds.y + bounds.h + radius) - y,
    },
  };
}
