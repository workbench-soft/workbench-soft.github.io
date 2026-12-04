import { describe, expect, it } from 'vitest';
import { gamePages } from './browser.ts';
import { connected, dismissWelcome } from './kinetic.ts';

describe('Kinetic campaign tabs, filters and empty results', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const page = await open('/games/kinetic/?new=1');
    await connected(page);
    await expect(page).toBeAccessible();
    await dismissWelcome(page);
    await page.locator('#campaign-open').click();
    const dialog = page.locator('dialog[open]');
    await dialog.waitFor();
    await expect(page).toBeAccessible();
    await dialog.getByLabel('Search campaign', { exact: true }).fill('no-such-invention-93817');
    await dialog.getByText('0 missions shown', { exact: true }).waitFor();
    await expect(page).toBeAccessible();
    await dialog.getByLabel('Search campaign', { exact: true }).fill('');
    await dialog.getByRole('tab', { name: 'Generated', exact: true }).click();
    await expect(page).toBeAccessible();
    await dialog.getByRole('tab', { name: 'Custom', exact: true }).click();
    await expect(page).toBeAccessible();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await expect(page).toBeAccessible();
  });
});
