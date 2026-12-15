import { Vector3, type Camera } from 'three';
import { axisTriad } from './axes.ts';
import { toRender, type Vec3 } from './types.ts';

export const AXIS_COLORS = { x: '#e5534b', y: '#57ab5a', z: '#539bf5' } as const;
/** Pixels between the top of a part and the knob of its height handle. */
export const HANDLE_GAP = 28;
export const HANDLE_RADIUS = 9;

/** Screen point of a physics-frame point, in CSS pixels of the board. */
export function toScreen(camera: Camera, p: Vec3, width: number, height: number) {
  const v = new Vector3(...toRender(p)).project(camera);
  return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height, visible: v.z > -1 && v.z < 1 };
}

/** X, Y and Z arms in the lower left corner, so a projection always says which way is which. */
export function paintTriad(g: CanvasRenderingContext2D, camera: Camera, height: number) {
  const [cx, cy] = [44, height - 44];
  g.save();
  g.lineWidth = 3;
  g.font = 'bold 12px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const arm of axisTriad(camera, 26)) {
    g.globalAlpha = arm.facing ? 1 : 0.55;
    g.strokeStyle = g.fillStyle = AXIS_COLORS[arm.axis];
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + arm.dx, cy + arm.dy);
    g.stroke();
    if (Math.hypot(arm.dx, arm.dy) > 6) g.fillText(arm.axis.toUpperCase(), cx + arm.dx * 1.35, cy + arm.dy * 1.35);
  }
  g.restore();
}

/** Knob above the part or ghost; dragging it up or down changes height. Returns where it is. */
export function paintHeightHandle(g: CanvasRenderingContext2D, top: { x: number; y: number }) {
  const knob = { x: top.x, y: top.y - HANDLE_GAP };
  g.save();
  g.strokeStyle = '#f5d76e';
  g.fillStyle = '#1f2933';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(top.x, top.y);
  g.lineTo(knob.x, knob.y + HANDLE_RADIUS);
  g.stroke();
  g.beginPath();
  g.arc(knob.x, knob.y, HANDLE_RADIUS, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(knob.x, knob.y - 4);
  g.lineTo(knob.x, knob.y + 4);
  g.moveTo(knob.x - 3, knob.y - 1);
  g.lineTo(knob.x, knob.y - 4);
  g.lineTo(knob.x + 3, knob.y - 1);
  g.stroke();
  g.restore();
  return knob;
}
