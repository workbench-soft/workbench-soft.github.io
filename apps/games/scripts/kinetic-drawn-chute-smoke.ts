import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { toScreen } from '../src/kinetic/spatial/overlay-2d.ts';
import { aimCamera, makeCamera } from '../src/kinetic/spatial/views.ts';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { WALLED3D_LATE_MISSIONS } from '../src/shared/walled3d/missions.ts';
import { openAuthoredMission } from './kinetic-authored-room-fixture.ts';
import { closePanels, openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';

// The editor opens a spatial mission on this target and scale, and builds on the floor.
const TARGET: [number, number, number] = [480, 500, 0];
const FLOOR_Y = 620;
const BUILD_STEP = 12;
/** The points a player clicks from the top view, with the height of the build plane under each. */
const POINTS = [
  [100, 200, 0],
  [480, 272, 0],
  [480, 356, -260],
] as const;

// Spatial Workshop: Behind the block. From the top view the player clicks the points of one chute,
// lowers the build plane between clicks, takes a wrong point back, finishes with Enter and wins.
export async function drawnChuteSmoke(page: Page) {
  const [puzzle] = WALLED3D_LATE_MISSIONS;
  const level = authoredId(AUTHORED.indexOf(puzzle));
  await openAuthoredMission(page, level, puzzle.level.title);
  await page.waitForFunction(
    (title) => document.getElementById('objective-title')?.textContent === title,
    puzzle.level.title,
  );
  await page.locator('#spatial-view').selectOption('top');
  const goals = page.locator('#toggle-objective');
  if ((await goals.getAttribute('aria-expanded')) === 'true') await goals.click();
  await openPanel(page, 'library');
  await page.locator('[data-kind="drawnChute"]').press('Enter');
  await closePanels(page);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const box = await page.locator('#board').boundingBox();
  assert.ok(box);
  const camera = makeCamera('top');
  aimCamera(camera, { view: 'top', width: box.width, height: box.height, scale: 0.8, target: TARGET, yaw: 0, pitch: 0 }); // prettier-ignore
  const click = async (x: number, y: number, z: number) => {
    const at = toScreen(camera, [x, y, z], box.width, box.height);
    await page.mouse.move(box.x + at.x - 6, box.y + at.y);
    await page.mouse.click(box.x + at.x, box.y + at.y);
    await paint(page);
  };
  const parts = page.locator('#part-picker option');
  const before = await parts.count();
  let steps = 0;
  for (const [x, y, z] of POINTS) {
    const wanted = Math.round((FLOOR_Y - y) / BUILD_STEP);
    for (; steps < wanted; steps++) await page.keyboard.press('PageUp');
    for (; steps > wanted; steps--) await page.keyboard.press('PageDown');
    await click(x, y, z);
  }
  await click(700, POINTS[2][1], -260);
  await page.keyboard.press('Backspace');
  assert.equal(await parts.count(), before, 'Nothing joins the scene before the chute is finished');
  if (process.env.CHUTE_SHOT) await page.screenshot({ path: process.env.CHUTE_SHOT + '-draw.png' });
  await page.keyboard.press('Enter');
  await page.waitForFunction((old) => document.querySelectorAll('#part-picker option').length > old, before);
  await page.locator('#save-status[data-status="saved"]').waitFor();
  await page.locator('#spatial-view').selectOption('perspective');
  await paint(page);
  if (process.env.CHUTE_SHOT) await page.screenshot({ path: process.env.CHUTE_SHOT + '-done.png' });
  await page.locator('#play').press('Enter');
  await page.locator('#victory').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('#reset').press('Enter');
  await waitForPhase(page, 'EDIT');
  console.log('SPATIAL_WORKSHOP_CHUTE ' + JSON.stringify({ id: level, title: puzzle.level.title }));
}
