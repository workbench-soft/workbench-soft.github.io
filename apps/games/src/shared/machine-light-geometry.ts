/** A part as light sees it: an oriented box, or a circle for a ball. */
export type LightShape = { id: string; x: number; y: number; a: number; w: number; h: number; round: boolean };
export type RayHit = { t: number; nx: number; ny: number };

/** First crossing of the ray (ox, oy) + t·(dx, dy) with the shape's outline, for t in (min, max]. */
export function hitShape(s: LightShape, ox: number, oy: number, dx: number, dy: number, min: number, max: number) {
  return s.round ? hitCircle(s, ox, oy, dx, dy, min, max) : hitBox(s, ox, oy, dx, dy, min, max);
}

function hitCircle(s: LightShape, ox: number, oy: number, dx: number, dy: number, min: number, max: number) {
  const r = Math.min(s.w, s.h) / 2;
  const fx = ox - s.x;
  const fy = oy - s.y;
  const b = fx * dx + fy * dy;
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - c;
  if (disc < 0) return undefined;
  const root = Math.sqrt(disc);
  const t = -b - root > min ? -b - root : -b + root;
  if (t <= min || t > max) return undefined;
  return { t, nx: (fx + dx * t) / r, ny: (fy + dy * t) / r };
}

// Slab test in the box's own frame; the normal is the face the ray enters.
function hitBox(s: LightShape, ox: number, oy: number, dx: number, dy: number, min: number, max: number) {
  const c = Math.cos(s.a);
  const n = Math.sin(s.a);
  const lx = (ox - s.x) * c + (oy - s.y) * n;
  const ly = -(ox - s.x) * n + (oy - s.y) * c;
  const ldx = dx * c + dy * n;
  const ldy = -dx * n + dy * c;
  let near = -Infinity;
  let far = Infinity;
  let axis = 0;
  for (const [o, d, half, k] of [
    [lx, ldx, s.w / 2, 0],
    [ly, ldy, s.h / 2, 1],
  ] as const) {
    if (Math.abs(d) < 1e-12) {
      if (o < -half || o > half) return undefined;
      continue;
    }
    const t1 = (-half - o) / d;
    const t2 = (half - o) / d;
    const lo = Math.min(t1, t2);
    if (lo > near) [near, axis] = [lo, k];
    far = Math.min(far, Math.max(t1, t2));
  }
  if (near > far || near <= min || near > max) return undefined;
  const sign = -Math.sign(axis === 0 ? ldx : ldy);
  const [lnx, lny] = axis === 0 ? [sign, 0] : [0, sign];
  return { t: near, nx: lnx * c - lny * n, ny: lnx * n + lny * c };
}

export const rotate = (dx: number, dy: number, angle: number): [number, number] => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [dx * c - dy * s, dx * s + dy * c];
};
