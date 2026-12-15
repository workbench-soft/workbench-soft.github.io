import type { Camera } from 'three';
import { AXIS_COLORS, toScreen } from './overlay-2d.ts';
import { AXES, type Axis, type Vec3 } from './types.ts';
import { pointerRay } from './ray.ts';
import { axisParameter } from './axis-drag.ts';

export const MOVE_HANDLE_RADIUS = 22;
export type MoveHandle = { axis: Axis; x: number; y: number; fromX: number; fromY: number };
type Point = { x: number; y: number };

/** Screen-sized handles stay legible at every zoom; omit an axis viewed head-on. */
export function moveHandles(camera: Camera, center: Vec3, width: number, height: number, knob: Point | null) {
  const origin = toScreen(camera, center, width, height);
  if (!origin.visible || origin.x < 0 || origin.x > width || origin.y < 0 || origin.y > height) return [];
  const directions = AXES.map((axis, index) => {
    const p = [...center] as [number, number, number];
    p[index] += axis === 'y' ? -32 : 32;
    const end = toScreen(camera, p, width, height);
    const dx = end.x - origin.x;
    const dy = end.y - origin.y;
    return { axis, dx, dy, length: end.visible ? Math.hypot(dx, dy) : 0 };
  });
  const max = Math.max(...directions.map((d) => d.length));
  const handles: MoveHandle[] = [];
  for (const d of directions) {
    if (d.length < Math.max(0.01, max * 0.18)) continue;
    for (const distance of [76, 100, 124, -76, -100, -124]) {
      const x = origin.x + (d.dx / d.length) * distance;
      const y = origin.y + (d.dy / d.length) * distance;
      if (x < MOVE_HANDLE_RADIUS || x > width - MOVE_HANDLE_RADIUS) continue;
      if (y < MOVE_HANDLE_RADIUS || y > height - MOVE_HANDLE_RADIUS) continue;
      if (knob && Math.hypot(x - knob.x, y - knob.y) < MOVE_HANDLE_RADIUS + 14) continue;
      if (handles.some((h) => Math.hypot(x - h.x, y - h.y) < MOVE_HANDLE_RADIUS * 2)) continue;
      const ray = pointerRay(camera, (x / width) * 2 - 1, 1 - (y / height) * 2);
      if (axisParameter(center, d.axis, ray) === null) continue;
      handles.push({ axis: d.axis, x, y, fromX: origin.x, fromY: origin.y });
      break;
    }
  }
  return handles;
}

export function hitMoveHandle(handles: readonly MoveHandle[], x: number, y: number) {
  return handles.find((h) => Math.hypot(h.x - x, h.y - y) <= MOVE_HANDLE_RADIUS);
}

export function paintMoveHandles(g: CanvasRenderingContext2D, handles: readonly MoveHandle[]) {
  g.save();
  g.lineCap = 'round';
  g.font = 'bold 14px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const h of handles) {
    const color = AXIS_COLORS[h.axis];
    g.beginPath();
    g.moveTo(h.fromX, h.fromY);
    g.lineTo(h.x, h.y);
    g.strokeStyle = '#1f2933';
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = color;
    g.lineWidth = 3;
    g.stroke();
    g.beginPath();
    g.arc(h.x, h.y, 15, 0, Math.PI * 2);
    g.fillStyle = '#1f2933';
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillText(h.axis.toUpperCase(), h.x, h.y);
  }
  g.restore();
}
