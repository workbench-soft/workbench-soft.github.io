import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { audioPrivacyStats, installAudioPrivacyPolicy } from './kinetic-audio-privacy.ts';
import { audioTransportStats, configureAudioContexts } from './kinetic-audio-context.ts';
import type { AudioPrivacyFixture } from './kinetic-audio-privacy-fixture.ts';

async function ready(page: Page, online = true) {
  await page.waitForFunction(() => document.body?.dataset.ready === 'true');
  assert.equal(await page.locator('body').getAttribute('data-app'), 'real app fixture');
  if (online) assert.equal(await page.locator('body').getAttribute('data-hint'), 'real hint fixture');
  await page.waitForLoadState('networkidle');
}

export async function audioPrivacyNative(browser: Browser, fixture: AudioPrivacyFixture, localTLS: boolean) {
  const baseline = await browser.newContext({ ignoreHTTPSErrors: localTLS });
  await installAudioPrivacyPolicy(baseline, fixture.origin);
  const control = await baseline.newPage();
  await control.goto(fixture.origin + '/games/privacy-fixture/');
  await ready(control);
  await baseline.close();
  const reachedWithoutRoute = fixture.telemetry().length;
  assert.ok(reachedWithoutRoute > 0, 'The counted local preload endpoint proves the negative control is live');
  fixture.requests.length = 0;
  configureAudioContexts(browser, fixture.origin, localTLS);
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(fixture.origin + '/games/privacy-fixture/');
  await ready(page);
  await page.reload();
  await ready(page);
  const opened = page.waitForEvent('popup');
  await page.locator('#popup').click();
  const popup = await opened;
  await ready(popup);
  await popup.close();
  assert.equal(await page.evaluate(() => 'localTelemetryFixtureRan' in window), false);
  assert.deepEqual(fixture.telemetry(), [], 'No parser, preload, iframe, popup or beacon reaches the endpoint');
  await page.goto(fixture.origin + '/games/kinetic/?resume=1');
  await ready(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('/games/kinetic/offline-worker.js');
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  const beforeOffline = fixture.requests.length;
  const transportBefore = audioTransportStats(context);
  await page.reload();
  await ready(page, false);
  assert.equal(
    fixture.requests.length,
    beforeOffline,
    'The actual Kinetic worker restores its cache without origin delivery',
  );
  const transportAfter = audioTransportStats(context);
  if (transportBefore) {
    assert.equal(transportAfter!.openedTunnels, transportBefore.openedTunnels);
    assert.equal(transportAfter!.activeSockets + transportAfter!.pendingTunnels + transportAfter!.activeTunnels, 0);
  }
  await context.setOffline(false);
  await page.reload();
  await ready(page);
  const guard = audioPrivacyStats(context)!;
  assert.equal(guard.active, true);
  assert.equal(guard.unguardedResponses, 0);
  assert.ok(guard.intercepted > 0, 'The pre-navigation guard handles requests that CSP cannot prevent');
  await context.close();
  const fresh = await browser.newContext();
  const freshPage = await fresh.newPage();
  await freshPage.goto(fixture.origin + '/games/privacy-fixture/');
  await ready(freshPage);
  await fresh.close();
  assert.deepEqual(fixture.telemetry(), [], 'The guard also protects each independent fresh context');
  return {
    passed: true,
    reachedWithoutRoute,
    guardedUpstreamDeliveries: 0,
    guard,
    transportBefore,
    transportAfter,
    limits:
      'WebKit can bypass routing for controlled-page subresources. The built worker scope is checked separately; arbitrary worker code and redirected URLs are not isolated.',
  };
}
