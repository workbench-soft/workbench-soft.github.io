import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Part } from '../src/shared/machine.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';

const ids = (page: Page) =>
  page
    .locator('#part-picker option')
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));

export async function placeCablePart(page: Page, part: Part) {
  assert.equal(part.a, 0, 'Cable reference poses are unrotated');
  const existing = await ids(page);
  await openPanel(page, 'library');
  const tile = page.locator('[data-kind="' + part.kind + '"]');
  await tile.waitFor({ state: 'visible' });
  assert.equal(await tile.locator('svg').count(), 1);
  await tile.press('Enter');
  await openPanel(page, 'inspector');
  await page.locator('#place-center').press('Enter');
  await page.waitForFunction(
    (before) =>
      Array.from((document.getElementById('part-picker') as HTMLSelectElement).options).some(
        (option) => !before.includes(option.value),
      ),
    existing,
  );
  const id = (await ids(page)).find((candidate) => !existing.includes(candidate));
  assert.ok(id);
  await selectPart(page, id);
  const precise = page.locator('#precise-panel details');
  if ((await precise.getAttribute('open')) === null) await precise.locator('summary').press('Enter');
  await page.locator('#precise-x').fill(String(part.x));
  await page.locator('#precise-y').fill(String(part.y));
  await page.locator('#apply-pose').press('Enter');
  await page.waitForFunction(
    ({ x, y }) =>
      Number(document.getElementById('pos-x')?.textContent) === x &&
      Number(document.getElementById('pos-y')?.textContent) === y,
    { x: part.x, y: part.y },
  );
  return id;
}

export async function connectCableParts(page: Page, from: string, to: string) {
  await selectPart(page, from);
  await page.locator('#connect-selected').press('Enter');
  await selectPart(page, to);
  await page.locator('#connect-selected').press('Enter');
}
