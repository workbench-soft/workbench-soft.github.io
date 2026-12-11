import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { rampPose } from '../src/shared/spatial-missions/geometry.ts';
import { SPATIAL_MISSIONS } from '../src/shared/spatial-missions/missions.ts';
import { closePanels, openPanel, paint, selectPart } from './kinetic-panel-smoke-support.ts';
import { turnTo } from './kinetic-depth-turn.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';

const partIds = (page: Page) =>
  page
    .locator('#part-picker option')
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));

// Picks the library ramp and presses the board centre, with the mouse or a finger.
async function placeRamp(page: Page, kind: string, touch: boolean) {
  const before = await partIds(page);
  await openPanel(page, 'library');
  const tile = page.locator('[data-kind="' + kind + '"]');
  await (touch ? tile.tap() : tile.click());
  await closePanels(page);
  await paint(page);
  const box = await page.locator('#board').boundingBox();
  assert.ok(box);
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await (touch ? page.touchscreen.tap(centre.x, centre.y) : page.mouse.click(centre.x, centre.y));
  await page.waitForFunction((old) => document.querySelectorAll('#part-picker option').length > old, before.length);
  const id = (await partIds(page)).find((candidate) => !before.includes(candidate));
  assert.ok(id, 'The pressed ramp joins the scene');
  return id;
}

const field = (page: Page, name: string) =>
  page
    .locator('#spatial-' + name)
    .inputValue()
    .then(Number);

// W16 S3D07: Diagonal ramp, chapter 12. The phone peer places the ramp by touch
// and deletes it, the author places it with the mouse, types the depth pose and
// turns the last 15° with the keyboard, and the phone starts the run by touch.
export async function depthSmoke(a: Page, b: Page) {
  const puzzle = SPATIAL_MISSIONS[0];
  const [ramp] = puzzle.solution;
  const [x, y, z, yaw, roll] = rampPose(ramp);
  const slot = AUTHORED.indexOf(puzzle);
  assert.ok(slot >= 0 && puzzle.level.space === 'spatial', 'Registered spatial mission');
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#level').selectOption(String(authoredId(slot)));
  for (const page of [a, b])
    await page.waitForFunction(
      (title) => document.getElementById('objective-title')?.textContent === title,
      puzzle.level.title,
    );
  // The mission stocks one ramp: the phone places it and takes it back before the author builds.
  const tried = await placeRamp(b, ramp.kind, true);
  await selectPart(b, tried);
  await b.locator('#delete').tap();
  await a.waitForFunction((gone) => !document.querySelector(`#part-picker option[value="${gone}"]`), tried);
  const id = await placeRamp(a, ramp.kind, false);
  // Leave placement, so the turn keys reach the placed ramp and not the library choice.
  await openPanel(a, 'inspector');
  const cancel = a.locator('#placement-cancel');
  if (await cancel.isVisible()) await cancel.click();
  await cancel.waitFor({ state: 'hidden' });
  await selectPart(a, id);
  const typed: [string, number][] = [
    ['y', y],
    ['z', z],
    ['x', x],
    ['yaw', yaw + 15],
    ['roll', roll],
  ];
  // The editor takes one room edit at a time and refuses the next until the room confirms the last.
  const saved = () => a.locator('#save-status[data-status="saved"]').waitFor();
  for (const [name, value] of typed) {
    await saved();
    await a.locator('#spatial-' + name).fill(String(value));
    await a.locator('#spatial-' + name).press('Tab');
    await a.waitForFunction(
      ([n, v]) => Math.abs(Number((document.getElementById('spatial-' + n) as HTMLInputElement).value) - v) < 0.6,
      [name, value] as const,
    );
  }
  await saved();
  await turnTo(a, 'Shift+T', yaw);
  assert.ok(Math.abs((await field(a, 'z')) - z) < 0.6 && Math.abs((await field(a, 'roll')) - roll) < 0.6);
  await saved();
  await b.locator('#play').tap();
  for (const page of [b, a]) await page.locator('#victory').waitFor({ state: 'visible' });
  await a.locator('#reset').press('Enter');
  await waitForPhase(a, 'EDIT');
  console.log('W16_DEPTH_MISSION ' + JSON.stringify({ id: authoredId(slot), title: puzzle.level.title }));
}
