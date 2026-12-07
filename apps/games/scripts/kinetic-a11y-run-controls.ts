import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { nativeTabTo, accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilityShot } from './kinetic-a11y-evidence.ts';
import { readablePhaseLabel } from './kinetic-a11y-phase-label.ts';

export async function nativeRunControls(page: Page, label: string) {
  await readablePhaseLabel(page, label + '-edit');
  await nativeTabTo(page, '#step');
  await accessibleTarget(page, '#step', 44);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await readablePhaseLabel(page, label + '-paused');
  await nativeTabTo(page, '#run-options > summary');
  assert.equal(
    await page.locator('#run-options > summary').getAttribute('aria-label'),
    '1×, simulation speed and timing',
  );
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
  assert.equal(
    await page.locator('#run-options > summary').getAttribute('aria-label'),
    '0.25×, simulation speed and timing',
  );
  await page.locator('#run-clock span').waitFor();
  assert.match(await page.locator('#run-clock').innerText(), /Tick 1\b/);
  await accessibilityShot(page, label + '-run-speed-menu');
  await nativeTabTo(page, '#run-clock');
  await accessibilityShot(page, label + '-run-clock');
  await nativeTabTo(page, '#run-options > summary', true);
  await page.keyboard.press('Enter');
  await accessibilityShot(page, label + '-run-paused');
}
