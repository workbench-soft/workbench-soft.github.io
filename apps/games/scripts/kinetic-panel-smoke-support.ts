import assert from 'node:assert/strict';
import type { Locator, Page } from 'playwright';

export type PanelName = 'library' | 'inspector';
export const panelNames: PanelName[] = ['library', 'inspector'];

export async function openPanel(page: Page, name: PanelName, expandTools = true) {
  const toggle = page.locator('#toggle-' + name);
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await page.locator('#' + name + '-panel .panel-body').waitFor({ state: 'visible' });
  if (name === 'inspector' && expandTools) await expandInspectorTools(page);
}

// Existing editor scenarios exercise all tool bodies; startup tests opt out.
export async function expandInspectorTools(page: Page) {
  await page.locator('.inspector-group').evaluateAll((nodes) => {
    for (const node of nodes) (node as HTMLDetailsElement).open = true;
  });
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
  const label = control.toString();
  const box = await control.boundingBox();
  const viewport = page.viewportSize();
  assert.ok(box && viewport, label + ' has a viewport bounding box');
  assert.ok(box.width > 0 && box.height > 0, label + ' has nonzero dimensions');
  assert.ok(
    box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1,
    label + ' fits the viewport: ' + JSON.stringify({ box, viewport }),
  );
  const hit = await control.evaluate((node) => {
    const r = node.getBoundingClientRect();
    const point = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    const target = document.elementFromPoint(point.x, point.y);
    return {
      receives: target === node || (target !== null && node.contains(target)),
      point,
      stack: document
        .elementsFromPoint(point.x, point.y)
        .slice(0, 5)
        .map((element) => ({
          tag: element.tagName,
          id: element.id,
          class: element.getAttribute('class'),
          text: element.textContent?.slice(0, 100),
        })),
    };
  });
  assert.equal(hit.receives, true, label + ' receives pointer input at its centre: ' + JSON.stringify(hit));
}

export async function panelWidth(page: Page, name: PanelName) {
  const width = Number(await page.locator('#' + name + '-resizer').getAttribute('aria-valuenow'));
  const box = await page.locator('#' + name + '-panel').boundingBox();
  assert.ok(box && Math.abs(box.width - width) <= 1, 'Rendered panel width matches its separator value');
  return width;
}

export async function assertNoticeClear(page: Page, name: PanelName) {
  const notice = page.locator('#notice');
  await notice.waitFor({ state: 'visible' });
  const [message, panel] = await Promise.all([notice.boundingBox(), page.locator('#' + name + '-panel').boundingBox()]);
  assert.ok(message && panel, 'The notice and open panel remain visible');
  const overlapX = Math.min(message.x + message.width, panel.x + panel.width) - Math.max(message.x, panel.x);
  const overlapY = Math.min(message.y + message.height, panel.y + panel.height) - Math.max(message.y, panel.y);
  assert.ok(overlapX <= 1 || overlapY <= 1, name + ' stays clear of the notice: ' + JSON.stringify({ message, panel }));
}

export async function paint(page: Page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
