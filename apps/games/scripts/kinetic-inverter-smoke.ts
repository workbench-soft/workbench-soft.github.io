import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function inverterSmoke(a: Page, b: Page) {
  const volume = a.locator('#sound-volume');
  await volume.fill('35');
  assert.equal(await volume.inputValue(), '35');
  assert.equal(await b.locator('#sound-volume').inputValue(), '100');
  await a.locator('#sound').click();
  assert.equal(await a.locator('#sound').getAttribute('aria-pressed'), 'true');
  assert.equal(await b.locator('#sound').getAttribute('aria-pressed'), 'false');
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#level').selectOption('-22');
  await b.waitForFunction(() => document.getElementById('objective-title')?.textContent === 'Emergency stop');
  await a.locator('[data-kind="notGate"]').click();
  await a.locator('#place-center').click();
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  const inverter = await a.locator('#part-picker').inputValue();
  await a.locator('#part-picker').selectOption('challenge-sensor');
  await a.locator('#connect-selected').click();
  await a.locator('#part-picker').selectOption(inverter);
  await a.locator('#connect-selected').click();
  await b.waitForFunction(() => document.getElementById('wire-count')?.textContent === '1 / 2');
  await a.locator('#connect-selected').click();
  await a.locator('#part-picker').selectOption('challenge-receiver');
  await a.locator('#connect-selected').click();
  await b.waitForFunction(() => document.getElementById('wire-count')?.textContent === '2 / 2');
  await a.locator('#play').click();
  await b.locator('#victory').waitFor({ state: 'visible' });
  await a.locator('#victory').waitFor({ state: 'visible' });
  await a.reload();
  await a.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  assert.equal(await volume.inputValue(), '35');
  assert.equal(await a.locator('#sound').getAttribute('aria-pressed'), 'true');
  await a.locator('#sound').click();
  assert.equal(await a.locator('#sound').getAttribute('aria-pressed'), 'false');
  await volume.fill('100');
}
