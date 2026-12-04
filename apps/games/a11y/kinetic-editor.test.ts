import { describe, expect, it } from 'vitest';
import { gamePages } from './browser.ts';
import { assertNoOverflow, closePanels, connected, dismissWelcome, openPanel } from './kinetic.ts';

describe('Kinetic library, inspector, selection, history and simulation', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const page = await open('/games/kinetic/?new=1');
    await connected(page);
    await expect(page).toBeAccessible();
    await dismissWelcome(page);
    await expect(page).toBeAccessible();
    await openPanel(page, 'library');
    await expect(page).toBeAccessible();
    await page.locator('#parts-search').fill('no-such-part-93817');
    await page.getByText('No matching parts. Change the filters.', { exact: true }).waitFor();
    await expect(page).toBeAccessible();
    await page.locator('#parts-search').fill('');
    await page.locator('[data-kind=hamster]').click();
    await openPanel(page, 'inspector');
    await page.locator('#place-center').click();
    await page.locator('#save-status[data-status=saved]').waitFor({ state: 'attached' });
    await expect.poll(() => page.locator('#part-picker').inputValue()).not.toBe('');
    await expect(page).toBeAccessible();
    await page.locator('#inspector-history-undo').scrollIntoViewIfNeeded();
    await expect(page).toBeAccessible();
    await closePanels(page);
    await page.locator('#play').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    await expect(page).toBeAccessible();
    await page.locator('#pause').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    await expect(page).toBeAccessible();
    await page.locator('#reset').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    await expect(page).toBeAccessible();
    await assertNoOverflow(page);
  });
});
