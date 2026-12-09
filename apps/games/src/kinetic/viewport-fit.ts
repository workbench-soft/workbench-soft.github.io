import { PARTS, WORLD, type Part } from '../shared/machine.ts';
import { projection } from './camera.ts';

export type Bounds = { left: number; top: number; right: number; bottom: number };
import type { Orbit } from './orientation.ts';
export type { Orbit } from './orientation.ts';
type Point = { x: number; y: number };
type Camera = { width: number; height: number; scale: number; ox: number; oy: number };
// Allow a positive scale even when the full world has only a pixel of room.
export const MIN_VIEW_SCALE = 1 / (8 * WORLD);
export const MAX_VIEW_SCALE = 3;
const MIN_MANUAL_SCALE = 0.15;

export function manualZoomScale(current: number, factor: number) {
  return Math.max(Math.min(MIN_MANUAL_SCALE, current), Math.min(MAX_VIEW_SCALE, current * factor));
}

export function projectPoint(point: Point, orbit?: Orbit, depth = 0): Point {
  if (!orbit) return point;
  const m = projection(orbit.yaw, orbit.pitch, orbit.roll);
  const x = point.x - 480;
  const y = point.y - 310;
  return { x: 480 + m.a * x + m.c * y + m.zx * depth, y: 310 + m.b * x + m.d * y + m.zy * depth };
}

export function sceneBounds(parts: readonly Part[], goals: readonly Point[] = [], orbit?: Orbit): Bounds {
  const bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  function rectangle(x: number, y: number, w: number, h: number, angle = 0, depth = 0) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    for (const dx of [-w / 2, w / 2]) {
      for (const dy of [-h / 2, h / 2]) {
        const p = projectPoint({ x: x + dx * c - dy * s, y: y + dx * s + dy * c }, orbit, depth);
        bounds.left = Math.min(bounds.left, p.x);
        bounds.right = Math.max(bounds.right, p.x);
        bounds.top = Math.min(bounds.top, p.y);
        bounds.bottom = Math.max(bounds.bottom, p.y);
      }
    }
  }
  for (const part of parts) {
    const spec = PARTS[part.kind];
    // Conservative GPU envelopes, checked against every rendered catalogue mesh.
    // Keep Three.js lazy: fitting uses dimensions, never loads renderer geometry.
    // A catapult coil and throwing lip reach 10 px past its arm.
    const margin = orbit ? (spec.catapult ? 10 : spec.pneumatic ? 6 : spec.transmission ? 1 : 0) : 0;
    const tail = orbit && spec.buoyancy ? 30 : 0;
    const hamster = part.kind === 'hamster' || part.kind === 'switchedHamster';
    // The compatible Canvas orbit view also extrudes 13 px toward the viewer.
    const depths = !orbit ? [0] : spec.sphere ? [-spec.w / 2, spec.w / 2] : [hamster ? -28 : -15, 13];
    for (const depth of depths)
      rectangle(
        part.x - (tail / 2) * Math.sin(part.a),
        part.y + (tail / 2) * Math.cos(part.a),
        spec.w + margin * 2,
        (orbit && spec.round ? spec.w : spec.h) + margin * 2 + tail,
        part.a,
        depth,
      );
  }
  // Include the goal outline and its text above the target.
  for (const goal of goals) rectangle(goal.x, goal.y - 7, 100, 82);
  if (!parts.length && !goals.length) rectangle(480, 310, 960, 620);
  return bounds;
}

export function fitCamera(bounds: Bounds, width: number, height: number, maximumScale = MAX_VIEW_SCALE) {
  const padding = Math.min(32, Math.max(0, Math.min(width, height) / 8));
  const wanted = Math.min(
    Math.max(1, width - padding * 2) / Math.max(1, bounds.right - bounds.left),
    Math.max(1, height - padding * 2) / Math.max(1, bounds.bottom - bounds.top),
  );
  const scale = Math.max(MIN_VIEW_SCALE, Math.min(MAX_VIEW_SCALE, maximumScale, wanted));
  return {
    scale,
    ox: width / 2 - ((bounds.left + bounds.right) / 2) * scale,
    oy: height / 2 - ((bounds.top + bounds.bottom) / 2) * scale,
    limited: wanted < MIN_VIEW_SCALE,
  };
}

export function resizeCamera(view: Camera, width: number, height: number) {
  return { ox: view.ox + (width - view.width) / 2, oy: view.oy + (height - view.height) / 2 };
}
