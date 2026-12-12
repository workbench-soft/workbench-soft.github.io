import { openMissionTransitionWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { emptyHistoryWatch, watchHistory } from './kinetic-history-observer.ts';
import { fragmentFaultRoute } from './kinetic-fragment-fault-route.ts';
import { fragmentReady, fragmentShot } from './kinetic-fragment-support.ts';
import { fragmentFixture } from './kinetic-fragment-fixture.ts';
import { fragmentBasicSmoke } from './kinetic-fragment-basic-smoke.ts';
import { fragmentClipboardSmoke } from './kinetic-fragment-clipboard-smoke.ts';
import { clipboardFaults } from './kinetic-fragment-clipboard-faults.ts';
import { fragmentFallbackSmoke } from './kinetic-fragment-fallback-smoke.ts';
import { fragmentAsyncSmoke } from './kinetic-fragment-async-smoke.ts';
import { fragmentMobileSmoke } from './kinetic-fragment-mobile-smoke.ts';
import { fragmentNetworkSmoke } from './kinetic-fragment-network-smoke.ts';
import { fragmentConflictSmoke } from './kinetic-fragment-conflict-smoke.ts';
import { fragmentPeerSmoke } from './kinetic-fragment-peer-smoke.ts';
import { fragmentMissionSmoke } from './kinetic-fragment-mission-smoke.ts';

export async function fragmentRoomSmoke(source: Page) {
  const browser = source.context().browser()!;
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const origin = new URL(source.url()).origin;
  for (const context of [desktop, mobile])
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  const a = await desktop.newPage(),
    b = await mobile.newPage();
  await clipboardFaults(a);
  const watches = [emptyHistoryWatch(), watchHistory(b)],
    errors: string[] = [];
  const faults = await fragmentFaultRoute(a, watches[0]);
  for (const page of [a, b]) {
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400 && new URL(response.url()).origin === origin)
        errors.push(`HTTP ${response.status()}: ${new URL(response.url()).pathname}`);
    });
  }
  try {
    await openMissionTransitionWorkshop(a, source.url());
    await fragmentReady(a, watches[0]);
    await joinFreeWorkshop(a, b);
    await fragmentReady(b, watches[1]);
    const { ids, selected, fragment } = await fragmentFixture(a, watches);
    await fragmentBasicSmoke(a, watches, selected);
    await fragmentClipboardSmoke(a, b, watches, selected);
    await fragmentFallbackSmoke(a, watches, fragment);
    await fragmentAsyncSmoke(a, b, watches, ids, faults);
    await fragmentMobileSmoke(b, [watches[1], watches[0]], selected);
    await fragmentNetworkSmoke(a, watches, selected);
    await fragmentConflictSmoke(a, b, watches, ids);
    await fragmentPeerSmoke(a, b, watches, ids);
    await fragmentMissionSmoke(a, b, watches);
    for (const page of [a, b]) {
      await openPanel(page, 'inspector');
      await page.locator('#copy-selection').scrollIntoViewIfNeeded();
    }
    await accessibilitySmoke([a, b]);
    assert.deepEqual(
      watches.flatMap((watch) => watch.rejected),
      [],
    );
    assert.deepEqual(errors, []);
    return fragment;
  } catch (error) {
    console.error('Fragment room failure', error);
    for (const [index, page] of [a, b].entries()) {
      console.error(
        'Fragment peer ' + index,
        watches[index].states.at(-1),
        watches[index].commands.slice(-4),
        watches[index].rejected,
      );
      await fragmentShot(page, 'failure-' + index).catch(() => undefined);
    }
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
