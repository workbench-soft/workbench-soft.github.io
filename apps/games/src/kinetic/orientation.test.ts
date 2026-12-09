import { OrthographicCamera, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { unproject } from './camera.ts';
import { configureCamera } from './gpu-camera.ts';
import { orbitBasis, rotateOrbit } from './orientation.ts';
import { pinchView } from './pinch-gesture.ts';
import { projectPoint } from './viewport-fit.ts';

it('keeps a level horizon on a sideways drag and makes the view follow the pointer', () => {
  const view = { yaw: 0.2, pitch: 0.4, roll: 0 };
  rotateOrbit(view, 23, 0);
  expect(view.yaw).toBeLessThan(0.2);
  expect(view.pitch).toBeCloseTo(0.4);
  expect(orbitBasis(view).right[2]).toBeCloseTo(0);
});

it('keeps the exact pitch and roll across repeated sideways steps', () => {
  const view = { yaw: 0.5, pitch: 0.38, roll: 0 };
  for (let step = 0; step < 12; step++) rotateOrbit(view, 20, 0);
  expect(view.pitch).toBe(0.38);
  expect(view.roll).toBe(0);
  rotateOrbit(view, 0, 20);
  expect(view.pitch).not.toBe(0.38);
});

it('matches Canvas, Three and editor hit testing with the camera rolled', () => {
  const view = { width: 920, height: 480, scale: 1, ox: 20, oy: 29, yaw: 0.6, pitch: 0.44, roll: 1.9 };
  const camera = new OrthographicCamera(0, 0, 0, 0, 1, 24000);
  configureCamera(camera, view);
  const canvas = projectPoint({ x: 581, y: 290 }, view, 8);
  const gpu = new Vector3(581, -290, 8).project(camera);
  expect(canvas.x + view.ox).toBeCloseTo(((gpu.x + 1) * view.width) / 2);
  expect(canvas.y + view.oy).toBeCloseTo(((1 - gpu.y) * view.height) / 2);
  const surface = projectPoint({ x: 581, y: 290 }, view);
  const hit = unproject(surface.x - 480, surface.y - 310, view.yaw, view.pitch, view.roll);
  expect(hit.x + 480).toBeCloseTo(581);
  expect(hit.y + 310).toBeCloseTo(290);
});

it('pins the same edit-plane point beneath a twisting and zooming pinch', () => {
  const view = { orbit: true, yaw: 0.2, pitch: 0.4, roll: 0, ox: 20, oy: 19, scale: 0.8 };
  const point = { x: 311, y: 374 };
  const before = projectPoint(point, view);
  const centre = { x: before.x * view.scale + view.ox, y: before.y * view.scale + view.oy };
  const target = { x: centre.x + 41, y: centre.y - 22 };
  const next = {
    ...view,
    ...pinchView({ centre, distance: 85, angle: 0.2 }, { centre: target, distance: 102, angle: 1.2 }, view),
  };
  const after = projectPoint(point, next);
  expect(next.roll).toBeCloseTo(-1);
  expect(after.x * next.scale + next.ox).toBeCloseTo(target.x);
  expect(after.y * next.scale + next.oy).toBeCloseTo(target.y);
});
