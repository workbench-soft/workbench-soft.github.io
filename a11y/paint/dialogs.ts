import type { Page } from 'playwright';
import { expect } from 'vitest';
import { modelDirectory } from './services';

export async function* dialogStates(page: Page) {
  await page.locator('#recentFiles').click();
  await page
    .locator('#recentMessage')
    .filter({ hasText: /No recent|recent project|saved/i })
    .waitFor();
  yield { page, label: 'Recent projects' };
  await page.keyboard.press('Escape');
  await page.locator('#recoveryPanel').waitFor({ state: 'hidden' });

  await page.locator('#save').click();
  await page.locator('#exportDialog').waitFor();
  yield { page, label: 'PNG export' };
  for (const format of ['image/jpeg', 'image/webp']) {
    await page.locator('#exportFormat').selectOption(format);
    yield { page, label: format + ' export' };
  }
  await page.locator('#exportName').fill('');
  expect(await page.locator('#exportName').evaluate((input: HTMLInputElement) => input.validity.valid)).toBe(false);
  yield { page, label: 'Export validation' };
  await page.keyboard.press('Escape');
  await page.locator('#exportDialog').waitFor({ state: 'hidden' });

  await page.locator('#upscale').click();
  await page.locator('#upscaleDialog').waitFor();
  await page.locator('#seedvr2Availability').filter({ hasText: 'Start ComfyUI with SeedVR2 installed' }).waitFor();
  yield { page, label: 'AI upscale settings' };
  await page.locator('#upscaleModelManager summary').click();
  await page.locator('#modelCacheList > div').nth(2).waitFor();
  expect(await page.locator('#modelStorageInfo').textContent()).toContain('Shared disk: ' + modelDirectory);
  yield { page, label: 'Model inventory and download controls' };
  await page.keyboard.press('Escape');
  await page.locator('#upscaleDialog').waitFor({ state: 'hidden' });
}
