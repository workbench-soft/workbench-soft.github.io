// The share of a pixel that a tool covers, from the geometry alone. Pixel centers sit at half coordinates.

/** A round stroke from `a` to `b`. `feather` is the share of the radius that fades out. */
export function strokeCoverage(a, b, width, feather = 0) {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const length = dx * dx + dy * dy;
  const outer = width / 2 + 0.5;
  const inner = Math.max(0, (width / 2) * (1 - feather) - 0.5);
  return (x, y) => {
    const [px, py] = [x + 0.5 - a.x, y + 0.5 - a.y];
    const along = Math.max(0, Math.min(1, (px * dx + py * dy) / length));
    const distance = Math.hypot(px - along * dx, py - along * dy);
    return Math.max(0, Math.min(1, (outer - distance) / (outer - inner)));
  };
}

// Simpson's rule over the normal density. The step is far finer than one 8-bit level needs.
function normalShare(from, to) {
  const [low, high] = [Math.max(-6, from), Math.min(6, to)];
  if (high <= low) return 0;
  const steps = 200;
  const width = (high - low) / steps;
  let sum = 0;
  for (let i = 0; i <= steps; i++) {
    const weight = i === 0 || i === steps ? 1 : i % 2 ? 4 : 2;
    sum += weight * Math.exp(-((low + i * width) ** 2) / 2);
  }
  return (sum * width) / 3 / Math.sqrt(2 * Math.PI);
}

/** A rectangle whose edge fades inward as a Gaussian. Feather never reaches outside the rectangle. */
export function softRectCoverage(from, to, feather) {
  const axis = (at, low, high) => {
    const center = at + 0.5;
    if (center < low || center > high) return 0;
    return feather ? normalShare((low - center) / feather, (high - center) / feather) : 1;
  };
  const columns = Array.from({ length: 256 }, (_, x) => axis(x, from.x, to.x));
  const rows = Array.from({ length: 256 }, (_, y) => axis(y, from.y, to.y));
  return (x, y) => columns[x] * rows[y];
}
