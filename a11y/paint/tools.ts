import { expect } from 'vitest';
import type { Page } from 'playwright';

export async function* toolStates(page: Page) {
  const tools = page.locator('[data-tool]');
  const count = await tools.count();
  expect(count).toBeGreaterThanOrEqual(18);
  for (let index = 0; index < count; index++) {
    const button = tools.nth(index);
    await button.click();
    expect(await button.getAttribute('aria-pressed')).toBe('true');
    yield { page, label: 'Tool: ' + (await button.getAttribute('data-tool')) };
    await button.hover();
    yield { page, label: 'Hovered tool: ' + (await button.getAttribute('data-tool')) };
  }
  await page.locator('#layerAdd').click();
  expect(await page.locator('#layerList .layer-row').count()).toBe(2);
  yield { page, label: 'Two layers with selected layer controls' };
  await page.locator('#plus').click();
  const zoom = page.locator('#zoom');
  expect(await zoom.getAttribute('aria-label')).toContain(await zoom.innerText());
  yield { page, label: 'Zoomed canvas and controls' };
}
