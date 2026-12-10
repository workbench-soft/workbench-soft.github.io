import type { Part } from './machine.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { collisionProxy } from './machine-body-contract.ts';

// Ignore tiny contact slop, but report real initial penetration.
const SLOP = 1;
type Axis = { x: number; y: number };
type Geometry = ReturnType<typeof collisionProxy>;
type Proxy = Exclude<Geometry, { shape: 'compound' }>;
type Pose = Pick<Part, 'x' | 'y' | 'a'>;

function worldBoxes(pose: Pose, geometry: Extract<Geometry, { shape: 'compound' }>) {
  const [horizontal, vertical] = axes(pose.a);
  return geometry.boxes.map(({ x, y, w, h, angle }) => ({
    pose: {
      x: pose.x + horizontal.x * x + vertical.x * y,
      y: pose.y + horizontal.y * x + vertical.y * y,
      a: pose.a + angle,
    },
    proxy: { shape: 'box', width: w, height: h, unit: 'px' } as const,
  }));
}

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

function circleBox(circle: Pose, r: number, box: Pose, w: number, h: number): boolean {
  const basis = axes(box.a);
  const delta = { x: circle.x - box.x, y: circle.y - box.y };
  const x = Math.max(0, Math.abs(dot(delta, basis[0])) - w / 2);
  const y = Math.max(0, Math.abs(dot(delta, basis[1])) - h / 2);
  return Math.hypot(x, y) < r - SLOP;
}

export function collisionOverlap(a: Part, b: Part): boolean {
  const pa = collisionProxy(shapedSpec(a));
  const pb = collisionProxy(shapedSpec(b));
  return overlaps(a, pa, b, pb);
}

function overlaps(a: Pose, pa: Geometry, b: Pose, pb: Geometry): boolean {
  if (pa.shape === 'compound') return worldBoxes(a, pa).some(({ pose, proxy }) => overlaps(pose, proxy, b, pb));
  if (pb.shape === 'compound') return worldBoxes(b, pb).some(({ pose, proxy }) => overlaps(a, pa, pose, proxy));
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
