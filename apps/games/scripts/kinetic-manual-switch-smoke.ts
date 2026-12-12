import { openFreeWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import { connected } from './kinetic-smoke-helpers.ts';
import type { Page } from 'playwright';

function waitForSetting(page: Page, value: string) {
  return page.waitForFunction(
    (expected) => (document.getElementById('part-setting') as HTMLSelectElement)?.value === expected,
    value,
  );
}

function waitForSignal(page: Page, text: string) {
  return page.waitForFunction((expected) => document.getElementById('signal-state')?.textContent === expected, text);
}

async function place(page: Page, kind: string, name: string) {
  await openPanel(page, 'library');
  await page.locator('[data-kind="' + kind + '"]').click();
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
  const option = page.locator('#part-picker option').filter({ hasText: name });
  await option.waitFor({ state: 'attached' });
  const id = await option.getAttribute('value');
  assert.ok(id);
  await selectPart(page, id);
  return id;
}

export async function manualSwitchSmoke(a: Page, b: Page) {
  await openFreeWorkshop(a);
  await joinFreeWorkshop(a, b);
  await connected(b);
  const source = await place(a, 'manualSwitch', 'Manual switch');
  const motor = await place(a, 'switchedWheel', 'Switched motor wheel');
  await selectPart(a, source);
  await selectPart(b, source);
  await waitForSetting(b, '0');
  await a.locator('#part-setting').selectOption('1');
  await a.locator('#part-settings-panel button[type="submit"]').click();
  await waitForSetting(b, '1');
  await a.locator('#connect-selected').click();
  await selectPart(a, motor);
  await a.locator('#connect-selected').click();
  await b.waitForFunction(() => document.getElementById('wire-count')?.textContent?.startsWith('1 /'));
  await selectPart(a, motor);
  await a.locator('#play').click();
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await waitForSignal(a, 'Signal: powered');
  await b.getByText('Live switch state', { exact: true }).waitFor();
  await b.locator('#part-setting').selectOption('0');
  await b.getByRole('button', { name: 'Set switch', exact: true }).click();
  await waitForSignal(a, 'Signal: input low');
  await a.locator('#pause').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await b.reload();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await selectPart(b, source);
  await b.getByText('Live switch state', { exact: true }).waitFor();
  assert.equal(await b.locator('#part-setting').inputValue(), '0');
  await a.locator('#reset').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await waitForSetting(b, '1');
  await b.getByText('Initial switch state', { exact: true }).waitFor();
}
