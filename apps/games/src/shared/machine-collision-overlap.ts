import { PARTS, type Part } from './machine.ts';
import { collisionProxy } from './machine-body-contract.ts';

// Ignore tiny contact slop, but report real initial penetration.
const SLOP = 1;
type Axis = { x: number; y: number };
type Proxy = ReturnType<typeof collisionProxy>;

function axes(angle: number): [Axis, Axis] {
  const x = Math.cos(angle);
  const y = Math.sin(angle);
  const horizontal = { x, y };
  const vertical = { x: -y, y: x };
  return [horizontal, vertical];
}

const dot = (a: Axis, b: Axis) => a.x * b.x + a.y * b.y;

function radius(proxy: Proxy, basis: [Axis, Axis], axis: Axis): number {
  if (proxy.shape === 'circle') return proxy.radius;
  return (proxy.width * Math.abs(dot(basis[0], axis)) + proxy.height * Math.abs(dot(basis[1], axis))) / 2;
}

function circleBox(circle: Part, r: number, box: Part, w: number, h: number): boolean {
  const basis = axes(box.a);
  const delta = { x: circle.x - box.x, y: circle.y - box.y };
  const x = Math.max(0, Math.abs(dot(delta, basis[0])) - w / 2);
  const y = Math.max(0, Math.abs(dot(delta, basis[1])) - h / 2);
  return Math.hypot(x, y) < r - SLOP;
}

export function collisionOverlap(a: Part, b: Part): boolean {
  const pa = collisionProxy(PARTS[a.kind]);
  const pb = collisionProxy(PARTS[b.kind]);
  const delta = { x: b.x - a.x, y: b.y - a.y };
  if (pa.shape === 'circle' && pb.shape === 'circle') {
    return Math.hypot(delta.x, delta.y) < pa.radius + pb.radius - SLOP;
  }
  if (pa.shape === 'circle' && pb.shape === 'box') return circleBox(a, pa.radius, b, pb.width, pb.height);
  if (pa.shape === 'box' && pb.shape === 'circle') return circleBox(b, pb.radius, a, pa.width, pa.height);
  const aa = axes(a.a);
  const ba = axes(b.a);
  for (const axis of [...aa, ...ba]) {
    const depth = radius(pa, aa, axis) + radius(pb, ba, axis) - Math.abs(dot(delta, axis));
    if (depth <= SLOP) return false;
  }
  return true;
}
