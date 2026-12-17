import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';
import { closePanels, openPanel, panelExpanded, visibleControl } from './kinetic-panel-smoke-support.ts';

async function swipe(page: Page, selector: string, dx: number, dy: number, cancel = false) {
  const box = await page.locator(selector).boundingBox();
  assert.ok(box);
  const start = { id: 0, x: box.x + box.width / 2, y: box.y + Math.min(40, box.height / 2) };
  await withCameraTouch(page, async (session) => {
    await dispatchTouch(session, 'touchStart', [start]);
    for (const step of [0.25, 0.5, 0.75, 1])
      await dispatchTouch(session, 'touchMove', [{ ...start, x: start.x + dx * step, y: start.y + dy * step }]);
    await dispatchTouch(session, cancel ? 'touchCancel' : 'touchEnd');
  });
}

export async function panelMobileSmoke(page: Page) {
  console.log('Panels: mobile close, Escape, native grip swipe, cancellation and content gestures');
  await page.setViewportSize({ width: 390, height: 844 });
  await closePanels(page);
  for (const name of ['library', 'inspector'] as const) {
    await openPanel(page, name);
    await panelExpanded(page, name === 'library' ? 'inspector' : 'library', false);
    await visibleControl(page, page.locator('#play'));
    const back = page.locator('#close-' + name);
    assert.equal(await back.textContent(), 'Back to mechanism');
    await back.click();
    await panelExpanded(page, name, false);
    assert.equal(await page.locator('#toggle-' + name).evaluate((node) => node === document.activeElement), true);
    await openPanel(page, name);
    await page.keyboard.press('Escape');
    await panelExpanded(page, name, false);
    assert.equal(await page.locator('#toggle-' + name).evaluate((node) => node === document.activeElement), true);
    const grip = '#' + name + '-panel .panel-grip';
    await openPanel(page, name);
    await swipe(page, grip, 0, 25);
    await panelExpanded(page, name, true);
    await swipe(page, grip, 0, 90, true);
    await panelExpanded(page, name, true);
    await swipe(page, '#' + name + '-panel .panel-body', 0, 90);
    await panelExpanded(page, name, true);
    await swipe(page, grip, 0, 90);
    await panelExpanded(page, name, false);
    assert.equal(await page.locator('#toggle-' + name).evaluate((node) => node === document.activeElement), true);
  }
  await openPanel(page, 'library');
  const count = await page.locator('#part-picker option').count();
  await page.locator('[data-kind="ball"]').click();
  await panelExpanded(page, 'library', false);
  await visibleControl(page, page.locator('#quick-place'));
  const lines = await page.locator('#quick-place').evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
  });
  assert.equal(lines, 1, 'The Place label stays on one line in the mobile rail');
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  assert.equal(await page.locator('#part-picker option').count(), count, 'Choosing a tile only arms placement');
}
