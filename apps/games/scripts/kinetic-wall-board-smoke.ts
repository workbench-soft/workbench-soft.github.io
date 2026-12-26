import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { getLevel } from '../src/shared/machine-levels.ts';
import { v3Reference } from '../src/shared/machine-v3-reference.ts';
import { V3_COUNT, v3LevelId } from '../src/shared/machine-v3-id.ts';
import { groupPoint, resetGroupView } from './kinetic-group-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';

// W17 CH07: a wall board opened from the campaign. Both its parts sit in niches,
// so the player drops the ramp and the platform close to them and runs.
const NUMBER = 3;

export async function wallBoardSmoke(page: Page) {
  const id = v3LevelId(NUMBER);
  const { title } = getLevel(id)!;
  await page.locator('#campaign-open').click();
  const dialog = page.getByRole('dialog');
  const explore = dialog.getByRole('button', { name: 'Explore all levels and settings', exact: true });
  const generated = dialog.getByRole('tab', { name: 'Generated', exact: true });
  await explore.or(generated).first().waitFor();
  if (await explore.isVisible()) await explore.click();
  await generated.click();
  await dialog.getByLabel('Generated series', { exact: true }).selectOption('v3');
  const number = dialog.getByLabel('Generated mission number', { exact: true });
  assert.equal(await number.getAttribute('max'), String(V3_COUNT));
  await number.fill(String(NUMBER));
  page.once('dialog', (prompt) => void prompt.accept());
  await dialog.getByRole('button', { name: 'Open generated mission', exact: true }).click();
  await page.waitForFunction((text) => document.getElementById('objective-title')?.textContent === text, title);
  assert.ok((await page.locator('#terrain-summary li').count()) > 0, 'The objective lists the walls and niches');
  // The open goals card covers the ramp niche on a desktop.
  const goals = page.locator('#toggle-objective[aria-expanded="true"]');
  if (await goals.isVisible()) await goals.click();
  await resetGroupView(page);
  for (const [index, part] of v3Reference(id).solution.entries()) {
    await openPanel(page, 'library');
    await page.locator('[data-kind="' + part.kind + '"]').press('Enter');
    await paint(page);
    const point = await groupPoint(page, { x: part.x + 6, y: part.y - 5 });
    await page.mouse.click(point.x, point.y);
    const count = `${index + 1} / 2`;
    await page.waitForFunction((text) => document.getElementById('count')?.textContent === text, count);
    await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  }
  if (process.env.KINETIC_SCREENSHOT_DIR)
    await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/ch07-wall-board.png' });
  await page.locator('#play').press('Enter');
  await page.locator('#victory').waitFor({ state: 'visible', timeout: 30_000 });
  await page.locator('#reset').press('Enter');
  await waitForPhase(page, 'EDIT');
  console.log('W17_WALL_BOARD ' + JSON.stringify({ id, title }));
}
