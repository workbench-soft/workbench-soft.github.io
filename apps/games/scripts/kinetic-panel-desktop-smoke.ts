import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { openPanel, paint, panelExpanded, panelWidth } from './kinetic-panel-smoke-support.ts';

export async function panelDesktopSmoke(page: Page, peer: Page) {
  console.log('Panels: desktop keyboard, pointer resize, cancellation and local persistence');
  for (const [name, min, max, initial, grow, shrink] of [
    ['library', 180, 360, 220, 'ArrowRight', 'ArrowLeft'],
    ['inspector', 220, 420, 225, 'ArrowLeft', 'ArrowRight'],
  ] as const) {
    await panelExpanded(page, name, true);
    assert.equal(await panelWidth(page, name), initial);
    const separator = page.locator('#' + name + '-resizer');
    assert.equal(await separator.getAttribute('role'), 'separator');
    assert.equal(await separator.getAttribute('aria-orientation'), 'vertical');
    assert.equal(await separator.getAttribute('aria-valuemin'), String(min));
    assert.equal(await separator.getAttribute('aria-valuemax'), String(max));
    await separator.press('Enter');
    await panelExpanded(page, name, false);
    assert.equal(await page.locator('#toggle-' + name).evaluate((node) => node === document.activeElement), true);
    await openPanel(page, name);
    assert.equal(await panelWidth(page, name), initial, 'Enter collapse preserves the panel width');
    await separator.press('Home');
    assert.equal(await panelWidth(page, name), min);
    await separator.press(shrink);
    assert.equal(await panelWidth(page, name), min, 'Keyboard resize clamps at the minimum');
    await separator.press('End');
    assert.equal(await panelWidth(page, name), max);
    await separator.press(grow);
    assert.equal(await panelWidth(page, name), max, 'Keyboard resize clamps at the maximum');
    await separator.press('Home');
    await separator.press(grow);
    await separator.press('Shift+' + grow);
    assert.equal(await panelWidth(page, name), min + 50);
    const box = await separator.boundingBox();
    assert.ok(box);
    const direction = name === 'library' ? 1 : -1;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + direction * 30, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    assert.equal(await panelWidth(page, name), min + 80);
    const resized = await separator.boundingBox();
    assert.ok(resized);
    await page.mouse.move(resized.x + resized.width / 2, resized.y + resized.height / 2);
    await page.mouse.down();
    await page.mouse.move(resized.x + resized.width / 2 + direction * 40, resized.y + resized.height / 2);
    assert.equal(await panelWidth(page, name), min + 120);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    assert.equal(await panelWidth(page, name), min + 80, 'Escape restores the drag starting width');
  }
  await page.locator('#toggle-inspector').click();
  await panelExpanded(page, 'inspector', false);
  await page.reload();
  await connected(page);
  await panelExpanded(page, 'library', true);
  await panelExpanded(page, 'inspector', false);
  assert.equal(await panelWidth(page, 'library'), 260);
  await openPanel(page, 'inspector');
  assert.equal(await panelWidth(page, 'inspector'), 300);
  await page.locator('#toggle-inspector').click();
  await page.locator('#library-resizer').focus();
  await page.setViewportSize({ width: 390, height: 844 });
  await paint(page);
  await panelExpanded(page, 'library', false);
  await panelExpanded(page, 'inspector', false);
  assert.equal(await page.locator('#toggle-library').evaluate((node) => node === document.activeElement), true);
  await openPanel(page, 'inspector');
  await page.setViewportSize({ width: 1280, height: 800 });
  await paint(page);
  await panelExpanded(page, 'library', true);
  await panelExpanded(page, 'inspector', false);
  assert.equal(await panelWidth(page, 'library'), 260);
  await openPanel(page, 'inspector');
  assert.equal(await panelWidth(page, 'inspector'), 300);
  await peer.setViewportSize({ width: 1280, height: 800 });
  await paint(peer);
  await panelExpanded(peer, 'library', true);
  await panelExpanded(peer, 'inspector', false);
  assert.equal(await panelWidth(peer, 'library'), 220, 'The focused peer keeps its default library width');
  await openPanel(peer, 'inspector');
  assert.equal(await panelWidth(peer, 'inspector'), 225, 'The peer never inherits the owner’s panel widths');
  await peer.setViewportSize({ width: 390, height: 844 });
}
