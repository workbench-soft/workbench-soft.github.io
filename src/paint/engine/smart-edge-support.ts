type Bounds = { x: number; y: number; w: number; h: number };

// Level-order traversal gives each fringe pixel its nearest core without a
// separate distance buffer. Interior cores need not enter the frontier.
export function edgeSupport(coverage: Uint8Array | Uint8ClampedArray, w: number, h: number, radius: number) {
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
  const queue = new Int32Array(n);
  let end = 0;
  if (coreCount * 4 < n) {
    // Sparse text and line art: one linear pass is cheaper than checking each boundary.
    for (let i = 0; i < n; i++) {
      if (nearest[i] === i) queue[end++] = i;
    }
  } else end = enqueueBoundary(nearest, queue, w, h);
  let head = 0;
  for (let distance = 0; distance < radius && head < end; distance++) {
    const stop = end;
    while (head < stop) {
      const i = queue[head++];
      const x = i % w;
      const y = Math.floor(i / w);
      const x0 = Math.max(0, x - 1);
      const x1 = Math.min(w - 1, x + 1);
      const y0 = Math.max(0, y - 1);
      const y1 = Math.min(h - 1, y + 1);
      for (let ny = y0; ny <= y1; ny++) {
        for (let nx = x0; nx <= x1; nx++) {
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

function enqueueBoundary(nearest: Int32Array, queue: Int32Array, w: number, h: number) {
  let end = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (nearest[i] !== i) continue;
      const left = x > 0;
      const right = x + 1 < w;
      const up = y > 0;
      const down = y + 1 < h;
      if (
        (left && nearest[i - 1] < 0) ||
        (right && nearest[i + 1] < 0) ||
        (up && nearest[i - w] < 0) ||
        (down && nearest[i + w] < 0) ||
        (up && left && nearest[i - w - 1] < 0) ||
        (up && right && nearest[i - w + 1] < 0) ||
        (down && left && nearest[i + w - 1] < 0) ||
        (down && right && nearest[i + w + 1] < 0)
      )
        queue[end++] = i;
    }
  }
  return end;
}

export function edgeBounds(bounds: Bounds, width: number, height: number) {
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
