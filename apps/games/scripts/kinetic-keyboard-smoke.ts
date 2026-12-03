import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function keyboardSmoke(page: Page) {
  const canvas = page.locator('#board');
  const pan = page.locator('#pan');
  const select = page.locator('#select');
  const setting = page.getByRole('checkbox', { name: 'Canvas keyboard shortcuts' });
  await canvas.press('h');
  assert.equal(await pan.getAttribute('aria-pressed'), 'true');
  await canvas.press('v');
  assert.equal(await select.getAttribute('aria-pressed'), 'true');
  await page.locator('.precise-panel summary').press('h');
  assert.equal(await select.getAttribute('aria-pressed'), 'true');
  await setting.uncheck();
  await canvas.press('h');
  assert.equal(await select.getAttribute('aria-pressed'), 'true');
  await page.reload();
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  assert.equal(await setting.isChecked(), false);
  await setting.check();
  await canvas.press('h');
  assert.equal(await pan.getAttribute('aria-pressed'), 'true');
  await canvas.press('v');
}
