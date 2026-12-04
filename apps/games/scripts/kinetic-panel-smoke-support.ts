import assert from 'node:assert/strict';
import type { Locator, Page } from 'playwright';

export type PanelName = 'library' | 'inspector';
export const panelNames: PanelName[] = ['library', 'inspector'];

export async function openPanel(page: Page, name: PanelName) {
  const toggle = page.locator('#toggle-' + name);
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await page.locator('#' + name + '-panel .panel-body').waitFor({ state: 'visible' });
}

export async function closePanels(page: Page) {
  if (!(await page.evaluate(() => matchMedia('(max-width: 850px)').matches))) return;
  for (const name of panelNames) {
    if ((await page.locator('#toggle-' + name).getAttribute('aria-expanded')) === 'true')
      await page.locator('#close-' + name).click();
  }
}

export async function selectPart(page: Page, id: string) {
  await openPanel(page, 'inspector');
  await page.locator('#part-picker').selectOption(id);
}

export async function panelExpanded(page: Page, name: PanelName, expanded: boolean) {
  assert.equal(await page.locator('#toggle-' + name).getAttribute('aria-expanded'), String(expanded));
  assert.equal(await page.locator('#' + name + '-panel .panel-body').isVisible(), expanded);
}

export async function visibleControl(page: Page, control: Locator) {
  await control.waitFor({ state: 'visible' });
  const box = await control.boundingBox();
  const viewport = page.viewportSize();
  assert.ok(box && viewport);
  assert.ok(box.width > 0 && box.height > 0);
  assert.ok(box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1);
  assert.ok(box.y + box.height <= viewport.height + 1, 'Control fits the viewport');
  assert.equal(
    await control.evaluate((node) => {
      const r = node.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return hit === node || (hit !== null && node.contains(hit));
    }),
    true,
    'Control receives pointer input at its visible centre',
  );
}

export async function panelWidth(page: Page, name: PanelName) {
  const width = Number(await page.locator('#' + name + '-resizer').getAttribute('aria-valuenow'));
  const box = await page.locator('#' + name + '-panel').boundingBox();
  assert.ok(box && Math.abs(box.width - width) <= 1, 'Rendered panel width matches its separator value');
  return width;
}

export async function paint(page: Page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
