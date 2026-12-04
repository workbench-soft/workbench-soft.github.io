import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint, panelExpanded, selectPart } from './kinetic-panel-smoke-support.ts';

export async function panelStateSmoke(page: Page, part: string) {
  console.log('Panels: mounted DOM, focus, selection, search, details, draft and scroll preservation');
  await openPanel(page, 'library');
  await page.locator('#parts-search').fill('motor');
  await selectPart(page, part);
  const details = page.locator('#precise-panel details');
  if ((await details.getAttribute('open')) === null) await details.locator('summary').click();
  const input = page.locator('#precise-x');
  await input.fill('777.25');
  await input.focus();
  const selectors = ['#library-panel', '#inspector-panel', '#board', '#parts-search', '#part-picker', '#precise-x'];
  const original = await Promise.all(selectors.map((selector) => page.locator(selector).elementHandle()));
  assert.ok(original.every(Boolean));
  await page.setViewportSize({ width: 1400, height: 850 });
  await paint(page);
  assert.equal(await input.evaluate((node) => node === document.activeElement), true);
  const body = page.locator('#inspector-panel .panel-body');
  const scroll = await body.evaluate((node) => node.scrollTop);
  assert.ok(scroll > 0, 'The focused precise field exercises a scrolled inspector');
  for (const name of ['library', 'inspector'] as const) {
    await page.locator('#toggle-' + name).click();
    await panelExpanded(page, name, false);
    assert.equal(await page.locator('#toggle-' + name).evaluate((node) => node === document.activeElement), true);
    await openPanel(page, name);
  }
  assert.equal(await body.evaluate((node) => node.scrollTop), scroll, 'Collapse preserves the scroll offset');
  await page.setViewportSize({ width: 390, height: 844 });
  await paint(page);
  await openPanel(page, 'inspector');
  assert.equal(await input.inputValue(), '777.25');
  await input.focus();
  await page.setViewportSize({ width: 844, height: 390 });
  await paint(page);
  assert.equal(await input.evaluate((node) => node === document.activeElement), true);
  await page.locator('#close-inspector').click();
  await panelExpanded(page, 'inspector', false);
  assert.equal(await page.locator('#toggle-inspector').evaluate((node) => node === document.activeElement), true);
  await openPanel(page, 'library');
  assert.equal(await page.locator('#parts-search').inputValue(), 'motor');
  await openPanel(page, 'inspector');
  await page.setViewportSize({ width: 1280, height: 800 });
  await paint(page);
  assert.equal(await input.inputValue(), '777.25');
  assert.equal(await page.locator('#part-picker').inputValue(), part);
  assert.equal(await details.getAttribute('open'), '');
  assert.equal(await page.locator('#parts-search').inputValue(), 'motor');
  for (const [index, selector] of selectors.entries()) {
    assert.equal(await page.locator(selector).count(), 1, selector + ' remains unique');
    assert.equal(await page.locator(selector).evaluate((node, prior) => node === prior, original[index]), true);
    await original[index]?.dispose();
  }
  await page.locator('#parts-search').fill('');
}
