import type { Page } from 'playwright';
import { closePanels, openPanel, selectPart } from './kinetic-panel-smoke-support.ts';

/** Places a part at the board centre: one building action. Returns the new part's id. */
export async function placePart(page: Page, kind: string) {
  const ids = () =>
    page.locator('#part-picker option').evaluateAll((all) => all.map((o) => (o as HTMLOptionElement).value));
  const before = await ids();
  await tryPlace(page, kind);
  const added = await page.waitForFunction(
    (old) =>
      Array.from((document.getElementById('part-picker') as HTMLSelectElement).options)
        .map((o) => o.value)
        .find((id) => id && !old.includes(id)),
    before,
  );
  return (await added.jsonValue()) as string;
}

/** Moves a part to an exact point: the next building action. */
export async function movePart(page: Page, id: string, x: number, y: number) {
  await tryMove(page, id, x, y);
  await seesPart(page, id, x, y);
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
}

/** Waits until this player's board shows the part at the point. */
export async function seesPart(page: Page, id: string, x: number, y: number) {
  await selectPart(page, id);
  await page.waitForFunction(
    (to) =>
      Number(document.getElementById('pos-x')?.textContent) === to.x &&
      Number(document.getElementById('pos-y')?.textContent) === to.y,
    { x, y },
  );
}

export async function tryPlace(page: Page, kind: string) {
  await openPanel(page, 'library');
  await page.locator('[data-kind="' + kind + '"]').click();
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
}

/** Player parts used of the mission's budget, such as "1 / 2". */
export const partCount = (page: Page, value: string) =>
  page.waitForFunction((expected) => document.getElementById('count')?.textContent === expected, value);

async function tryMove(page: Page, id: string, x: number, y: number) {
  await page.locator('#part-picker option[value="' + id + '"]').waitFor({ state: 'attached' });
  await selectPart(page, id);
  const precise = page.locator('#precise-panel details');
  if ((await precise.getAttribute('open')) === null) await precise.locator('summary').click();
  await page.locator('#precise-x').fill(String(x));
  await page.locator('#precise-y').fill(String(y));
  await page.locator('#apply-pose').click();
}

export const phase = (page: Page, value: string) =>
  page.waitForFunction((expected) => document.getElementById('mode')?.textContent === expected, value);

export async function run(page: Page) {
  await closePanels(page);
  await page.locator('#play').click();
}
