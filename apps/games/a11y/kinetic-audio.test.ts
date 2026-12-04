import { describe, expect, it } from 'vitest';
import { gamePages } from './browser.ts';
import { connected, dismissWelcome, openPanel } from './kinetic.ts';

describe('Kinetic sound settings and real browser audio status', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const page = await open('/games/kinetic/?new=1');
    await connected(page);
    await expect(page).toBeAccessible();
    await dismissWelcome(page);
    await openPanel(page, 'inspector');
    await page.locator('#sound').scrollIntoViewIfNeeded();
    await expect(page).toBeAccessible();
    const before = await page.locator('#sound').getAttribute('aria-pressed');
    await page.locator('#sound').click();
    await expect.poll(() => page.locator('#sound').getAttribute('aria-pressed')).not.toBe(before);
    await expect(page).toBeAccessible();
    await page.locator('#sound-volume').focus();
    await page.locator('#sound-volume').press('Home');
    await expect.poll(() => page.locator('#sound-volume').inputValue()).toBe('0');
    await expect(page).toBeAccessible();
    await page.locator('#sound-volume').press('End');
    await expect(page).toBeAccessible();
  });
});
