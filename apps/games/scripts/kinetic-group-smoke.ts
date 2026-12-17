import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { groupFixture } from './kinetic-group-fixture.ts';
import { groupSelectionSmoke } from './kinetic-group-selection-smoke.ts';
import { groupCameraSmoke } from './kinetic-group-camera-smoke.ts';
import { groupMoveSmoke } from './kinetic-group-move-smoke.ts';
import { groupCancelSmoke } from './kinetic-group-cancel-smoke.ts';
import { groupMobileSmoke } from './kinetic-group-mobile-smoke.ts';
import { groupRemoteSmoke } from './kinetic-group-remote-smoke.ts';
import { groupReplaySmoke } from './kinetic-group-replay-smoke.ts';
import { groupNoticeSmoke } from './kinetic-group-notice-smoke.ts';
import { latest, watchGroup } from './kinetic-group-observer.ts';
import { groupIds, groupShot, openGroup } from './kinetic-group-support.ts';

export async function groupSmoke(source: Page, peer: Page) {
  const browser = source.context().browser();
  assert.ok(browser);
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const mobile = await browser.newContext({
    viewport: peer.viewportSize() ?? { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  const watches = [watchGroup(a), watchGroup(b)];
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
    if (process.env.KINETIC_SCREENSHOT_DIR) await mkdir(process.env.KINETIC_SCREENSHOT_DIR, { recursive: true });
    console.log('Group smoke: fresh contexts, disposable room and observers attached before navigation');
    assert.equal((await a.goto(new URL('/games/kinetic/?new=1', source.url()).href))?.status(), 200);
    await connected(a);
    assert.equal((await b.goto(a.url()))?.status(), 200);
    await connected(b);
    const ids = await groupFixture(a, b, watches);
    await groupSelectionSmoke(a, b, watches, ids);
    await groupCameraSmoke(a, watches[0], ids);
    await groupMoveSmoke(a, watches, ids);
    await groupCancelSmoke(a, watches, ids);
    await groupMobileSmoke(b, [watches[1], watches[0]], ids);
    await groupRemoteSmoke(a, b, watches, ids);
    await groupReplaySmoke(a, watches, [ids[0], ids[2]]);
    await groupNoticeSmoke(b, watches, [ids[0], ids[2]]);
    for (const page of [a, b]) await openGroup(page);
    await accessibilitySmoke([a, b]);
    assert.deepEqual(
      watches.flatMap((watch) => watch.rejected),
      [],
      'All accepted UI edits use current authoritative bases',
    );
    assert.deepEqual(errors, []);
    console.log(
      'Kinetic group smoke passed: native selection, atomic linked translation, peer cancellation, 3D fit/orbit, touch and six viewports.',
    );
  } catch (error) {
    console.error('Kinetic group smoke failed:', error);
    for (const [index, page] of [a, b].entries()) {
      console.log(
        'Group diagnostic ' +
          index +
          ': ' +
          JSON.stringify({
            state: watches[index].states.length ? latest(watches[index]) : null,
            selected: await groupIds(page).catch(() => []),
            edits: watches[index].edits.slice(-5),
            rejected: watches[index].rejected,
            notice: await page
              .locator('#notice')
              .textContent()
              .catch(() => null),
          }),
      );
      await groupShot(page, 'failure-' + index).catch(() => undefined);
    }
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
