import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Part } from '../src/shared/machine.ts';
import { arrangementBounds, arrangementCentre } from '../src/shared/machine-arrange-geometry.ts';
import { fitCamera, projectPoint, sceneBounds } from '../src/kinetic/viewport-fit.ts';
import { rotationAnchor } from '../src/kinetic/rotation-anchor.ts';
import { resetGroupView } from './kinetic-group-support.ts';
import { paint } from './kinetic-panel-smoke-support.ts';

// Locate the visible handle from public reset/fit controls and passive authoritative poses only.
export async function rotationPoints(page: Page, parts: Part[], orbit = false) {
  if ((await page.locator('#orbit').getAttribute('aria-pressed')) !== String(orbit))
    await page.locator('#orbit').click();
  await resetGroupView(page);
  const rect = await page.locator('#board').boundingBox();
  assert.ok(rect);
  const view = orbit ? { yaw: 0.32, pitch: 0.38 } : undefined;
  const camera = fitCamera(sceneBounds([], [], view), rect.width, rect.height, 1);
  const centre = arrangementCentre(parts);
  const requested = Math.max(
    24 / camera.scale,
    centre.y - Math.min(...parts.map((part) => arrangementBounds(part).top)) + 28 / camera.scale,
  );
  const { radius, offset } = rotationAnchor(
    { ...camera, width: rect.width, height: rect.height, orbit, yaw: 0.32, pitch: 0.38 },
    centre,
    requested,
  );
  const screen = (angle: number) => {
    const point = projectPoint(
      { x: centre.x + Math.sin(offset + angle) * radius, y: centre.y - Math.cos(offset + angle) * radius },
      view,
    );
    return { x: rect.x + camera.ox + point.x * camera.scale, y: rect.y + camera.oy + point.y * camera.scale };
  };
  await paint(page);
  return { start: screen(0), end: screen(Math.PI / 2), middle: screen(Math.PI / 4) };
}

export async function previewRotation(page: Page, points: Awaited<ReturnType<typeof rotationPoints>>) {
  await page.mouse.move(points.start.x, points.start.y);
  await page.mouse.down();
  await page.mouse.move(points.middle.x, points.middle.y, { steps: 4 });
}
