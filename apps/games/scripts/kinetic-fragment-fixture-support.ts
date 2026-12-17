import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Kind } from '../src/shared/machine.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historySaved } from './kinetic-history-support.ts';
import { fragmentDelete } from './kinetic-fragment-support.ts';

export async function emptyFragmentWorkshop(page: Page, watches: HistoryWatch[]) {
  await until(
    () => watches.every((watch) => watch.states.at(-1)?.level === -1),
    'The free workshop reaches every peer',
  );
  const ids = historyState(watches[0]).design.parts.map((part) => part.id);
  if (ids.length) await fragmentDelete(page, watches, ids);
  await openPanel(page, 'inspector');
  await page.locator('#grid-snap').selectOption('0');
  await page.locator('#mechanical-snap').uncheck();
}

export async function fragmentPlace(
  page: Page,
  watches: HistoryWatch[],
  kind: Kind,
  x: number,
  y: number,
  angle?: number,
) {
  await historySaved(page);
  await openPanel(page, 'library');
  const tile = page.locator('[data-kind="' + kind + '"]');
  const expand = page.locator('#expand-library[aria-expanded="false"]');
  if (!(await tile.isVisible()) && (await expand.isVisible())) await expand.click();
  const collection = page.getByRole('combobox', { name: 'Part collection' });
  if (!(await tile.isVisible()) && (await collection.isVisible())) await collection.selectOption('all');
  await tile.click();
  await openPanel(page, 'inspector');
  const placed = await historyCommit(page, watches, () => page.locator('#place-center').click(), undefined, 'put');
  const part = placed.after.design.parts.find((item) => !placed.before.design.parts.some((old) => old.id === item.id));
  assert.ok(part);
  await selectPart(page, part.id);
  const precise = page.locator('#precise-panel details');
  if ((await precise.getAttribute('open')) === null) await precise.locator('summary').click();
  await page.locator('#precise-x').fill(String(x));
  await page.locator('#precise-y').fill(String(y));
  const degrees = angle === undefined ? undefined : (angle * 180) / Math.PI;
  if (degrees !== undefined) await page.locator('#precise-angle').fill(String(degrees));
  const a = degrees === undefined ? part.a : (degrees * Math.PI) / 180;
  await historyCommit(
    page,
    watches,
    () => page.locator('#apply-pose').click(),
    {
      ...placed.after.design,
      parts: placed.after.design.parts.map((item) => (item.id === part.id ? { ...item, x, y, a } : item)),
    },
    'edit',
  );
  return part.id;
}

export async function fragmentLink(
  page: Page,
  watches: HistoryWatch[],
  from: string,
  to: string,
  port?: 'SET' | 'RESET',
) {
  await selectPart(page, from);
  await page.locator('#connect-selected').click();
  await selectPart(page, to);
  await historyCommit(
    page,
    watches,
    () =>
      port
        ? page.getByRole('button', { name: 'Connect to ' + port, exact: true }).click()
        : page.locator('#connect-selected').click(),
    undefined,
    'link',
  );
}

export async function fragmentSetting(page: Page, watches: HistoryWatch[], id: string, index: number, value: string) {
  await selectPart(page, id);
  const form = page.locator('#part-settings-panel form').nth(index);
  const field = form.locator('input, select');
  if (await field.evaluate((node) => node.tagName === 'SELECT')) await field.selectOption(value);
  else await field.fill(value);
  await historyCommit(
    page,
    watches,
    () => form.getByRole('button', { name: 'Apply setting', exact: true }).click(),
    undefined,
    'edit',
  );
}
