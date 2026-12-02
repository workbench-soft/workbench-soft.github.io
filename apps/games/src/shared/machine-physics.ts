import { PARTS, STEP, WORLD, type Body, type Link } from './machine.ts';

type Vec = { x: number; y: number };
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;
const cross = (a: Vec, b: Vec) => a.x * b.y - a.y * b.x;
const invMass = (b: Body) => (PARTS[b.kind].fixed ? 0 : 1600 / (PARTS[b.kind].w * PARTS[b.kind].h));
const invInertia = (b: Body) => (12 * invMass(b)) / (PARTS[b.kind].w ** 2 + PARTS[b.kind].h ** 2);
const clamp = (v: number, n: number) => Math.max(-n, Math.min(n, v));

function vertices(b: Body): Vec[] {
  const p = PARTS[b.kind];
  const points = p.round
    ? Array.from({ length: 12 }, (_, i) => [
        (Math.cos((i * Math.PI) / 6) * p.w) / 2,
        (Math.sin((i * Math.PI) / 6) * p.h) / 2,
      ])
    : [
        [-p.w / 2, -p.h / 2],
        [p.w / 2, -p.h / 2],
        [p.w / 2, p.h / 2],
        [-p.w / 2, p.h / 2],
      ];
  const c = Math.cos(b.a);
  const s = Math.sin(b.a);
  return points.map(([x, y]) => ({ x: b.x + x * c - y * s, y: b.y + x * s + y * c }));
}

function contact(a: Body, b: Body, av: Vec[], bv: Vec[]) {
  let depth = Infinity;
  let normal = { x: 0, y: 0 };
  for (const poly of [av, bv]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      const len = Math.hypot(q.x - p.x, q.y - p.y);
      const axis = { x: (p.y - q.y) / len, y: (q.x - p.x) / len };
      const ap = av.map((v) => dot(v, axis));
      const bp = bv.map((v) => dot(v, axis));
      const overlap = Math.min(Math.max(...ap), Math.max(...bp)) - Math.max(Math.min(...ap), Math.min(...bp));
      if (overlap <= 0) return null;
      if (overlap < depth) {
        depth = overlap;
        normal = axis;
      }
    }
  }
  if (dot({ x: b.x - a.x, y: b.y - a.y }, normal) < 0) normal = { x: -normal.x, y: -normal.y };
  // Average opposing support faces for a stable contact point on flat surfaces.
  const support = (vs: Vec[], dir: Vec) => {
    const max = Math.max(...vs.map((v) => dot(v, dir)));
    const face = vs.filter((v) => max - dot(v, dir) < 1.5);
    return { x: face.reduce((s, v) => s + v.x, 0) / face.length, y: face.reduce((s, v) => s + v.y, 0) / face.length };
  };
  const p = support(av, normal);
  const q = support(bv, { x: -normal.x, y: -normal.y });
  return { depth, normal, point: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 } };
}

function collide(a: Body, b: Body) {
  const ma = invMass(a);
  const mb = invMass(b);
  if (!ma && !mb) return;
  const hit = contact(a, b, vertices(a), vertices(b));
  if (!hit) return;
  const n = hit.normal;
  const ra = { x: hit.point.x - a.x, y: hit.point.y - a.y };
  const rb = { x: hit.point.x - b.x, y: hit.point.y - b.y };
  const ia = invInertia(a);
  const ib = invInertia(b);
  const rv = { x: b.vx - b.spin * rb.y - a.vx + a.spin * ra.y, y: b.vy + b.spin * rb.x - a.vy - a.spin * ra.x };
  const speed = dot(rv, n);
  const restitution = a.kind === 'bumper' || b.kind === 'bumper' ? 1.12 : 0.18;
  const j = Math.max(0, (-(1 + restitution) * speed) / (ma + mb + cross(ra, n) ** 2 * ia + cross(rb, n) ** 2 * ib));
  const t = { x: -n.y, y: n.x };
  const friction = clamp(-dot(rv, t) / (ma + mb + cross(ra, t) ** 2 * ia + cross(rb, t) ** 2 * ib), j * 0.5);
  const impulse = { x: n.x * j + t.x * friction, y: n.y * j + t.y * friction };
  a.vx -= impulse.x * ma;
  a.vy -= impulse.y * ma;
  a.spin -= cross(ra, impulse) * ia;
  b.vx += impulse.x * mb;
  b.vy += impulse.y * mb;
  b.spin += cross(rb, impulse) * ib;
  const correction = (Math.max(0, hit.depth - 0.3) * 0.72) / (ma + mb);
  a.x -= n.x * correction * ma;
  a.y -= n.y * correction * ma;
  b.x += n.x * correction * mb;
  b.y += n.y * correction * mb;
}

function solveLinks(items: Body[], links: Link[]) {
  const byId = new Map(items.map((b) => [b.id, b]));
  for (const link of links) {
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.max(0.01, Math.hypot(dx, dy));
    const force = clamp((len - link.length) * 0.12 + (((b.vx - a.vx) * dx + (b.vy - a.vy) * dy) / len) * 0.025, 18);
    a.vx += ((force * dx) / len) * invMass(a);
    a.vy += ((force * dy) / len) * invMass(a);
    b.vx -= ((force * dx) / len) * invMass(b);
    b.vy -= ((force * dy) / len) * invMass(b);
  }
}

export function step(items: Body[], links: Link[]) {
  solveLinks(items, links);
  const cells = new Map<string, number[]>();
  for (const [i, b] of items.entries()) {
    if (b.kind === 'paddle' || b.kind === 'wheel') {
      b.spin = b.kind === 'paddle' ? 1.6 : -2.4;
      b.a += b.spin * STEP;
    } else if (!PARTS[b.kind].fixed) {
      b.vy = clamp(b.vy + 560 * STEP, 900);
      b.vx = clamp(b.vx * 0.999, 900);
      b.spin = clamp(b.spin * 0.998, 18);
      b.x += b.vx * STEP;
      b.y += b.vy * STEP;
      b.a += b.spin * STEP;
      if (Math.abs(b.x) > WORLD || Math.abs(b.y) > WORLD) {
        b.x = clamp(b.x, WORLD);
        b.y = clamp(b.y, WORLD);
        b.vx = 0;
        b.vy = 0;
      }
    }
    const radius = Math.hypot(PARTS[b.kind].w, PARTS[b.kind].h) / 2;
    for (let x = Math.floor((b.x - radius) / 128); x <= Math.floor((b.x + radius) / 128); x++) {
      for (let y = Math.floor((b.y - radius) / 128); y <= Math.floor((b.y + radius) / 128); y++) {
        const key = x + ':' + y;
        const cell = cells.get(key) ?? [];
        cell.push(i);
        cells.set(key, cell);
      }
    }
  }
  const seen = new Set<number>();
  for (const cell of cells.values()) {
    for (let i = 0; i < cell.length; i++) {
      for (let j = i + 1; j < cell.length; j++) {
        const key = cell[i] * items.length + cell[j];
        if (seen.has(key)) continue;
        seen.add(key);
        collide(items[cell[i]], items[cell[j]]);
      }
    }
  }
}
