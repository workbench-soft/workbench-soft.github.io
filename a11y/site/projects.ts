import { expect } from 'vitest';
import type { Page } from 'playwright';

export async function* projectStates(page: Page) {
  const chips = page.locator('#projects .chip');
  for (let index = 0; index < (await chips.count()); index++) {
    const chip = chips.nth(index);
    await chip.click();
    expect(await chip.getAttribute('aria-pressed')).toBe('true');
    expect(await page.locator('details.group:visible').count()).toBeGreaterThan(0);
    yield page;
  }
  await page.locator('.chip[data-filter="all"]').click();
  const groups = page.locator('details.group');
  for (let index = 0; index < (await groups.count()); index++) {
    const group = groups.nth(index);
    await group.locator(':scope > summary').click();
    yield page;
    await group.locator(':scope > summary').click();
    yield page;
  }
  const more = page.locator('.proj .more:visible').first();
  await more.click();
  expect(await more.getAttribute('aria-expanded')).toBe('true');
  yield page;
  const feature = page.locator('.proj .feat details:visible').first();
  await feature.locator('summary').click();
  expect(await feature.getAttribute('open')).not.toBeNull();
  yield page;
  await feature.locator('summary').click();
  await more.click();
  expect(await more.getAttribute('aria-expanded')).toBe('false');
  yield page;
  await page.locator('footer').last().scrollIntoViewIfNeeded();
  yield page;
}
