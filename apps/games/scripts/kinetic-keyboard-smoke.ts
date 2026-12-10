import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel } from './kinetic-panel-smoke-support.ts';

export async function keyboardSmoke(page: Page) {
  const canvas = page.locator('#board');
  const pan = page.locator('#pan');
  const select = page.locator('#select');
  const setting = page.getByRole('checkbox', { name: 'Canvas keyboard shortcuts' });
  assert.equal(await page.locator('#link').isDisabled(), true);
  await canvas.press('h');
  assert.equal(await pan.getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#notice').textContent(), 'Drag to pan. Middle-drag to rotate the 3D view.');
  assert.equal(await page.locator('#link').getAttribute('aria-pressed'), 'false');
  await canvas.press('v');
  assert.equal(await select.getAttribute('aria-pressed'), 'true');
  await page.locator('#precise-panel > details > summary').press('h');
  assert.equal(await select.getAttribute('aria-pressed'), 'true');
  await setting.uncheck();
  assert.equal(await setting.isChecked(), false);
  await canvas.press('h');
  assert.equal(await select.getAttribute('aria-pressed'), 'true');
  await page.reload();
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await openPanel(page, 'inspector');
  assert.equal(await setting.isChecked(), false);
  await setting.focus();
  await setting.press('Space');
  assert.equal(await setting.isChecked(), true);
  await canvas.press('h');
  assert.equal(await pan.getAttribute('aria-pressed'), 'true');
  await select.click();
  assert.equal(await select.getAttribute('aria-pressed'), 'true');
  assert.equal(await pan.getAttribute('aria-pressed'), 'false');
}
