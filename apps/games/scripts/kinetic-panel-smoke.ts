import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'playwright';
import { clearWorkshop, connected, place } from './kinetic-smoke-helpers.ts';
import { expectPose, partCount, watchCameraEdits } from './kinetic-camera-support.ts';
import { panelDesktopSmoke } from './kinetic-panel-desktop-smoke.ts';
import { panelStateSmoke } from './kinetic-panel-state-smoke.ts';
import { panelMobileSmoke } from './kinetic-panel-mobile-smoke.ts';
import { panelLayoutSmoke } from './kinetic-panel-layout-smoke.ts';
import { panelRevealSmoke } from './kinetic-panel-reveal-smoke.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';

export async function panelSmoke(source: Page, peer: Page) {
  const browser = source.context().browser();
  assert.ok(browser);
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const mobile = await browser.newContext({ viewport: peer.viewportSize(), isMobile: true, hasTouch: true });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  const edits = [watchCameraEdits(a), watchCameraEdits(b)];
  const errors: string[] = [];
  const origin = new URL(source.url()).origin;
  for (const page of [a, b]) {
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push('Console: ' + message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400 && new URL(response.url()).origin === origin)
        errors.push(`HTTP ${response.status()}: ${new URL(response.url()).pathname}`);
    });
  }
  try {
    console.log('Panels: fresh desktop/mobile contexts and disposable workshop');
    assert.equal((await a.goto(new URL('/games/kinetic/?new=1', source.url()).href))?.status(), 200);
    await connected(a);
    await b.goto(a.url());
    await connected(b);
    a.once('dialog', (dialog) => void dialog.accept());
    await a.locator('#level').selectOption('-1');
    await clearWorkshop(a);
    const part = await place(a, 'gearDrive', 'Motor gear', 400, 300);
    await partCount(b, 1);
    assert.ok(edits[0].includes('put'), 'The edit observer saw the fixture placement on the initial socket');
    const baseline = edits.map((events) => events.length);
    await panelDesktopSmoke(a, b);
    await panelStateSmoke(a, part);
    await expectPose(b, part, 400, 300);
    await panelMobileSmoke(b);
    await panelLayoutSmoke(a);
    await panelRevealSmoke(b);
    await accessibilitySmoke([a, b]);
    assert.deepEqual(
      edits.map((events) => events.length),
      baseline,
      'Panel interactions never edit the shared design',
    );
    assert.deepEqual(errors, []);
    console.log(
      'Kinetic panel smoke passed: persistence, stable DOM and drafts, native touch, six viewports, reflow and reveals.',
    );
  } catch (error) {
    console.error('Kinetic panel smoke failed:', error);
    for (const [index, page] of [a, b].entries()) {
      console.log(
        'Panel state ' +
          index +
          ': ' +
          JSON.stringify(
            await page
              .locator('[aria-expanded]')
              .evaluateAll((nodes) => nodes.map((node) => [node.id, node.getAttribute('aria-expanded')]))
              .catch(() => []),
          ),
      );
      if (process.env.KINETIC_SCREENSHOT_DIR) {
        await mkdir(process.env.KINETIC_SCREENSHOT_DIR, { recursive: true }).catch(() => undefined);
        await page
          .screenshot({ path: join(process.env.KINETIC_SCREENSHOT_DIR, `w07-panels-failure-${index}.png`) })
          .catch(() => undefined);
      }
    }
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
