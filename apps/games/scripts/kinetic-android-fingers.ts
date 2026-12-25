import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { decodeSpatialView, SPATIAL_VIEW_KEY } from '../src/kinetic/spatial/view-store.ts';
import type { AndroidDevice } from './kinetic-android-driver.ts';
import { design } from './kinetic-ios-first-mission.ts';
import { settle, type IphonePage, type Point } from './kinetic-ios-page.ts';
import { choosePart } from './kinetic-ios-parts-panel.ts';

/** `adb input` has one finger only, so several fingers are sent through Chrome. Each frame lists the fingers on the glass. */
async function fingers(device: AndroidDevice, frames: Point[][]) {
  const send = (type: string, points: Point[]) =>
    device.cdp('Input.dispatchTouchEvent', { type, touchPoints: points.map((point, id) => ({ ...point, id })) });
  let down = 0;
  for (const points of frames) {
    await send(points.length > down ? 'touchStart' : 'touchMove', points);
    down = points.length;
    await delay(30);
  }
  await send('touchEnd', []);
}

const camera = async (page: IphonePage) => {
  await settle();
  return decodeSpatialView(await page.device.read((key) => localStorage.getItem(key), SPATIAL_VIEW_KEY));
};

/** The zoom of the 3D view is not saved, so the picture shows that it changed. */
const picture = async (device: AndroidDevice) => {
  await settle();
  return ((await device.cdp('Page.captureScreenshot', {})) as { data: string }).data;
};

const slide = (steps: number, at: (part: number) => Point[]) =>
  Array.from({ length: steps + 1 }, (_, index) => at(index / steps));

/** Pinch, a turn with two fingers, a turn with the compass and a cancelled part drag in the 3D workshop. */
export async function spatialTouch(page: IphonePage, device: AndroidDevice) {
  await device.read(() => void Object.defineProperty(navigator, 'onLine', { get: () => false }));
  await page.tap('[data-menu-mode="workshop3d"]');
  await page.until('project', () => new URL(location.href).searchParams.has('draft'));
  await choosePart(page, 'ramp');
  await page.touch([await page.centre('#board')]);
  await settle();
  const placed = await design(page);
  assert.equal(placed.parts.length, 1, 'A touch places a part in 3D');
  const board = await page.centre('#board');
  const pair = (gap: number, dx = 0): Point[] => [
    { x: board.x - gap + dx, y: board.y },
    { x: board.x + gap + dx, y: board.y },
  ];

  const near = await picture(device);
  await fingers(
    device,
    slide(10, (part) => pair(40 + 60 * part)),
  );
  assert.notEqual(await picture(device), near, 'A pinch changes the zoom');
  const start = await camera(page);
  await fingers(
    device,
    slide(10, (part) => pair(60, 70 * part)),
  );
  const dragged = await camera(page);
  assert.notEqual(dragged.yaw, start.yaw, 'Two fingers turn the view');

  const compass = await page.centre('#orbit');
  await page.touch([compass, { x: compass.x - 45, y: compass.y + 40 }]);
  const turned = await camera(page);
  assert.notEqual(turned.yaw, dragged.yaw, 'The compass turns the view');
  await device.shot('spatial-turned');

  const away = await picture(device);
  await page.tap('#zoom-reset');
  assert.notEqual(await picture(device), away, 'Fit all brings the part to the middle');
  const [one] = pair(0);
  await fingers(device, [[one], [{ ...one, x: one.x + 20 }], pair(20), pair(30)]);
  await settle();
  assert.deepEqual(await design(page), placed, 'A second finger cancels the drag, and no gesture edits the machine');
}
