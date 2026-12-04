import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { nativeTabTo, accessibleTarget } from './kinetic-a11y-focus.ts';

export async function nativeRunControls(page: Page) {
  await nativeTabTo(page, '#step');
  await accessibleTarget(page, '#step', 44);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await nativeTabTo(page, '#run-options > summary');
  await accessibleTarget(page, '#run-options > summary', 44);
  await page.keyboard.press('Enter');
  await nativeTabTo(page, '#run-speed');
  await accessibleTarget(page, '#run-speed', 44);
  await page.keyboard.press('Home');
  await page.waitForFunction(() => {
    const speed = document.getElementById('run-speed') as HTMLSelectElement | null;
    return speed?.value === '0.25' && speed.getAttribute('aria-disabled') !== 'true';
  });
  assert.equal(await page.locator('#run-speed').evaluate((node) => node === document.activeElement), true);
  await page.locator('#run-clock span').waitFor();
  assert.match(await page.locator('#run-clock').innerText(), /Tick 1\b/);
  await nativeTabTo(page, '#run-options > summary', true);
  await page.keyboard.press('Enter');
}
