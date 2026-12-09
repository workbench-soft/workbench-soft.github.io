import { dot, turn, turnView, type ViewBasis } from '@workbench-soft/view-rotation';
import { clampPitch, clampYaw } from './camera.ts';

export type Orbit = { yaw: number; pitch: number; roll?: number };

// In the shared frame the board's up is +Z, and the default view looks along +Y.
export function orbitBasis({ yaw, pitch, roll = 0 }: Orbit): ViewBasis {
  const sy = Math.sin(yaw);
  const cy = Math.cos(yaw);
  const sp = Math.sin(pitch);
  const cp = Math.cos(pitch);
  const basis: ViewBasis = {
    forward: [sy * cp, cy * cp, sp],
    up: [-sy * sp, -cy * sp, cp],
    right: [cy, -sy, 0],
  };
  return turn(basis, basis.forward, roll);
}

const steady = (next: number, previous: number) => (Math.abs(next - previous) < 1e-9 ? previous : next);

export function rotateOrbit(view: Orbit, dx: number, dy: number): boolean {
  const degreesPerPixel = 0.006 * (180 / Math.PI);
  const span = Math.hypot(dx, dy) * degreesPerPixel;
  const step = span > 20 ? 20 / span : 1;
  const basis = turnView(orbitBasis(view), dx * degreesPerPixel * step, dy * degreesPerPixel * step, view.roll);
  const [x, y, z] = basis.forward;
  // The basis round trip adds float noise; an axis the step didn't turn keeps its exact angle.
  const yaw = steady(Math.atan2(x, y), view.yaw);
  const pitch = steady(Math.atan2(z, Math.hypot(x, y)), view.pitch);
  const level = orbitBasis({ yaw, pitch });
  view.roll = steady(Math.atan2(dot(basis.up, level.right), dot(basis.up, level.up)), view.roll ?? 0);
  view.yaw = clampYaw(yaw);
  view.pitch = clampPitch(pitch);
  return view.yaw === yaw && view.pitch === pitch;
}
