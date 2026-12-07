import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { portActivate, portDestination, portFocus, portShot, portStart } from './kinetic-port-support.ts';
import type { PortFixture } from './kinetic-port-fixture.ts';

async function restorePortPanel(page: Page) {
  // Crossing the responsive breakpoint deliberately closes the compact sheet.
  // Reopen through the public keyboard control, never by focusing hidden DOM.
  const toggle = page.locator('#toggle-inspector');
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await portActivate(page, '#toggle-inspector');
  await page.locator('#inspector-panel .panel-body').waitFor({ state: 'visible' });
}

export async function portLayoutSmoke(page: Page, ids: PortFixture) {
  console.log('Ports: eight viewport sizes, native focus, 44 px targets, mounted choices and WCAG 2.2 AA');
  await portStart(page, ids.third, 'signal-out', 'touch');
  await portDestination(page, ids.gate, 'signal-in', 'touch');
  const select = await page.locator('#connection-port').elementHandle();
  assert.ok(select);
  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1280, 800],
    [1440, 900],
    [390, 360],
  ]) {
    await page.setViewportSize({ width, height });
    await paint(page);
    await restorePortPanel(page);
    console.log('Port keyboard layout: ' + width + 'x' + height);
    for (const id of ['connection-port', 'connection-target', 'connect-selected']) {
      await portFocus(page, '#' + id);
      await accessibleTarget(page, '#' + id, 44);
      assert.equal(await select.evaluate((node) => node.isConnected), true, 'Viewport changes retain the port control');
    }
    assert.equal(await page.locator('#connection-port').inputValue(), 'signal-in');
    await accessibilitySmoke([page]);
    await portShot(page, 'controls-' + width + 'x' + height);
  }
  await select.dispose();
  await page.setViewportSize({ width: 390, height: 844 });
  await paint(page);
  await restorePortPanel(page);
  await page.emulateMedia({ forcedColors: 'active', contrast: 'more', reducedMotion: 'reduce' });
  await portFocus(page, '#connection-target');
  await accessibilitySmoke([page]);
  await portShot(page, 'forced-colors-destinations');
  await page.emulateMedia({ forcedColors: 'none', contrast: 'no-preference', reducedMotion: 'no-preference' });
  await page.locator('#close-inspector').tap();
  await page.locator('#zoom-reset').tap();
  await paint(page);
  await portShot(page, 'canvas-compatible-preview');
}
