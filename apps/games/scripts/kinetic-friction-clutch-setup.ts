import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectPart } from './kinetic-panel-smoke-support.ts';
import { clearWorkshop, place } from './kinetic-smoke-helpers.ts';

export const clutchTorqueLabel = 'Maximum clutch torque per belt (N m)';

export async function clutchConnection(page: Page, from: string, to: string, count: number) {
  await selectPart(page, from);
  await page.locator('#connect-selected').press('Enter');
  await selectPart(page, to);
  await page.locator('#connect-selected').press('Enter');
  await page.waitForFunction(
    (expected) =>
      ['transmission-count', 'wire-count'].reduce(
        (total, id) => total + Number.parseInt(document.getElementById(id)?.textContent ?? '0'),
        0,
      ) === expected,
    count,
  );
}

export async function clutchFixture(a: Page, b: Page) {
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#level').selectOption('-1');
  await clearWorkshop(a);
  const drive = await place(a, 'pulleyTorqueHeavy', 'High-torque motor pulley', 180, 300);
  const clutch = await place(a, 'lightFrictionClutch', 'Light friction clutch', 420, 300);
  assert.equal(await a.getByLabel(clutchTorqueLabel, { exact: true }).inputValue(), '4');
  await a.getByLabel(clutchTorqueLabel, { exact: true }).fill('1');
  await a.getByRole('button', { name: 'Apply setting', exact: true }).click();
  await selectPart(b, clutch);
  await b.waitForFunction(() => (document.getElementById('part-setting') as HTMLInputElement)?.value === '1');
  const receiver = await place(a, 'pulleyGiant', 'Large reduction pulley', 700, 300);
  const source = await place(a, 'manualSwitch', 'Manual switch', 420, 100);
  const heavy = await place(a, 'heavyFrictionClutch', 'Heavy friction clutch', 420, 480);
  assert.equal(await a.getByLabel(clutchTorqueLabel, { exact: true }).inputValue(), '24');
  assert.match((await a.locator('#part-properties').textContent()) ?? '', /N m per belt at clutch shaft/);
  await clutchConnection(a, drive, clutch, 1);
  await clutchConnection(a, clutch, receiver, 2);
  await clutchConnection(a, source, clutch, 3);
  await a.locator('#save-status[data-status="saved"]').waitFor();
  await b.waitForFunction(() => document.getElementById('transmission-count')?.textContent?.startsWith('2 /'));
  return { drive, clutch, receiver, source, heavy };
}

export async function clutchSwitch(page: Page, source: string, on: boolean) {
  await selectPart(page, source);
  await page.getByLabel('Live switch state', { exact: true }).selectOption(on ? '1' : '0');
  await page.getByRole('button', { name: 'Set switch', exact: true }).tap();
}

export function clutchSignal(page: Page, powered: boolean) {
  return page.waitForFunction(
    (value) => document.getElementById('signal-state')?.textContent === value,
    powered ? 'Signal: powered' : 'Signal: input low',
  );
}
