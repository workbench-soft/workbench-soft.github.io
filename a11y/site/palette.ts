import { expect } from 'vitest';
import type { Page } from 'playwright';

export async function* paletteStates(page: Page) {
  const trigger = page.locator('#projects [data-palette]');
  const dialog = page.locator('#palette');
  const input = page.locator('#pal-q');
  await trigger.click();
  expect(await dialog.getAttribute('open')).not.toBeNull();
  expect(await input.evaluate((node) => node === document.activeElement)).toBe(true);
  expect(await page.locator('#pal-list [role=option]').count()).toBeGreaterThan(1);
  yield page;
  await input.press('ArrowDown');
  expect(await input.getAttribute('aria-activedescendant')).toBe('pal-opt-1');
  yield page;
  await input.press('ArrowUp');
  expect(await input.getAttribute('aria-activedescendant')).toBe('pal-opt-0');
  await input.fill('paint');
  await expect.poll(() => page.locator('#pal-list [role=option]').count()).toBeGreaterThan(0);
  yield page;
  await input.fill('unmatched-accessibility-fixture-394085');
  await expect.poll(() => page.locator('#pal-list [role=option]').count()).toBe(0);
  expect(await input.getAttribute('aria-activedescendant')).toBeNull();
  yield page;
  await input.press('Escape');
  await expect.poll(() => dialog.getAttribute('open')).toBeNull();
  await expect.poll(() => trigger.evaluate((node) => node === document.activeElement)).toBe(true);
  yield page;
  for (const query of ['', 'paint']) {
    await trigger.click();
    await input.fill(query);
    await expect.poll(() => page.locator('#pal-list [role=option]').count()).toBeGreaterThan(0);
    yield page;
    await input.press('Escape');
    await expect.poll(() => dialog.getAttribute('open')).toBeNull();
    await expect.poll(() => trigger.evaluate((node) => node === document.activeElement)).toBe(true);
    yield page;
  }
  await page.keyboard.press('Control+k');
  await input.fill('paint');
  await input.press('Enter');
  await expect.poll(() => dialog.getAttribute('open')).toBeNull();
  await expect.poll(() => page.evaluate(() => document.activeElement?.matches('.proj, .feat'))).toBe(true);
  yield page;
}
