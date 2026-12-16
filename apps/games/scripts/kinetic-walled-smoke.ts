import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { WALLED_MISSIONS } from '../src/shared/walled/missions.ts';
import { groupPoint, resetGroupView } from './kinetic-group-support.ts';
import { openPanel, paint, selectPart } from './kinetic-panel-smoke-support.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';
import { openAuthoredMission } from './kinetic-authored-room-fixture.ts';

const partIds = (page: Page) =>
  page
    .locator('#part-picker option')
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));

// W17 CH04: the Kicker niche mission has a compiled pipe and a floor niche.
// The player drops one ramp near the niche, the server seats it, and the ball
// runs through the pipe, jumps the gap and stops in the hole.
export async function walledSmoke(page: Page) {
  const puzzle = WALLED_MISSIONS[4];
  const [ramp] = puzzle.solution;
  const slot = AUTHORED.indexOf(puzzle);
  assert.ok(slot >= 0 && puzzle.level.tunnels?.[0]?.niches?.length, 'Registered tunnel mission with a niche');
  await openAuthoredMission(page, authoredId(slot), puzzle.level.title);
  await page.waitForFunction(
    (title) => document.getElementById('objective-title')?.textContent === title,
    puzzle.level.title,
  );
  assert.ok((await page.locator('#terrain-summary li').count()) > 0, 'The objective lists the walls and the niche');
  const before = await partIds(page);
  await resetGroupView(page);
  await openPanel(page, 'library');
  await page.locator('[data-kind="' + ramp.kind + '"]').press('Enter');
  await paint(page);
  // The centre is outside the allowed niche. Place directly near the socket.
  const point = await groupPoint(page, { x: ramp.x + 6, y: ramp.y - 4 });
  await page.mouse.click(point.x, point.y);
  await page.waitForFunction((old) => document.querySelectorAll('#part-picker option').length > old.length, before);
  const id = (await partIds(page)).find((candidate) => !before.includes(candidate));
  assert.ok(id);
  await selectPart(page, id);
  await page.waitForFunction(
    ({ x, y }) =>
      Math.abs(Number(document.getElementById('pos-x')?.textContent) - x) < 1.5 &&
      Math.abs(Number(document.getElementById('pos-y')?.textContent) - y) < 1.5,
    { x: ramp.x, y: ramp.y },
  );
  await page.locator('#save-status[data-status="saved"]').waitFor();
  await page.locator('#play').press('Enter');
  await page.locator('#victory').waitFor({ state: 'visible' });
  await page.locator('#reset').press('Enter');
  await waitForPhase(page, 'EDIT');
  console.log('W17_WALLED_MISSION ' + JSON.stringify({ id: authoredId(slot), title: puzzle.level.title }));
}
