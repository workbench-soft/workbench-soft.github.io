// Grow a bounded support mask at native resolution. A level-order traversal
// gives every fringe pixel a nearest core without an extra distance buffer.
export function edgeSupport(coverage, w, h, radius) {
  const n = w * h;
  const nearest = new Int32Array(n).fill(-1);
  let coreCount = 0;
  for (let i = 0; i < n; i++) {
    if (coverage[i * 4 + 3] < 128) continue;
    nearest[i] = i;
    coreCount++;
  }
  if (!coreCount) {
    for (let i = 0; i < n; i++) {
      if (!coverage[i * 4 + 3]) continue;
      nearest[i] = i;
      coreCount++;
    }
  }
  if (!coreCount || coreCount === n || radius <= 0) return nearest;

  // Only core boundary pixels can discover a new neighbor. A four-neighbor
  // check would miss diagonally adjacent holes, so examine all eight neighbors.
  const queue = new Int32Array(n);
  let end = 0;
  for (let i = 0; i < n; i++) {
    if (nearest[i] !== i || !hasUnselectedNeighbor(nearest, i, w, h)) continue;
    queue[end++] = i;
  }
  let head = 0;
  for (let distance = 0; distance < radius && head < end; distance++) {
    const stop = end;
    while (head < stop) {
      const i = queue[head++];
      const x = i % w;
      const y = Math.floor(i / w);
      for (let ny = Math.max(0, y - 1); ny <= Math.min(h - 1, y + 1); ny++) {
        for (let nx = Math.max(0, x - 1); nx <= Math.min(w - 1, x + 1); nx++) {
          const j = ny * w + nx;
          if (nearest[j] !== -1) continue;
          nearest[j] = nearest[i];
          queue[end++] = j;
        }
      }
    }
  }
  return nearest;
}

function hasUnselectedNeighbor(nearest, i, w, h) {
  const x = i % w;
  const y = Math.floor(i / w);
  for (let ny = Math.max(0, y - 1); ny <= Math.min(h - 1, y + 1); ny++) {
    for (let nx = Math.max(0, x - 1); nx <= Math.min(w - 1, x + 1); nx++) {
      if (nearest[ny * w + nx] === -1) return true;
    }
  }
  return false;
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
