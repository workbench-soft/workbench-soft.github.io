import { describe, expect, it } from 'vitest';
import { gamePages } from './browser.ts';
import { connected } from './kinetic.ts';

describe('Kinetic tutorial welcome and actual private-workshop guidance', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const page = await open('/games/kinetic/?new=1');
    await connected(page);
    await page.locator('#tutorial-start').waitFor();
    await expect(page).toBeAccessible();
    await page.locator('#tutorial-language').selectOption('ru');
    await page.locator('dialog[open][lang=ru]').waitFor();
    await expect(page).toBeAccessible();
    await page.locator('#tutorial-start').click();
    await page.locator('#tutorial-guide').waitFor();
    await connected(page);
    await expect(page).toBeAccessible();
    await page.locator('.tutorial-tip summary').click();
    await expect(page).toBeAccessible();
    await page.locator('#tutorial-show').click();
    await expect(page).toBeAccessible();
    await page.locator('#tutorial-skip').click();
    await page.locator('#tutorial-guide[data-step=platform]').waitFor();
    await expect(page).toBeAccessible();
    await page.locator('#tutorial-stop').click();
    await page.locator('#tutorial-guide').waitFor({ state: 'hidden' });
    await page.locator('#tutorial-help').click();
    await page.locator('#tutorial-resume').waitFor();
    await expect(page).toBeAccessible();
  });
});
