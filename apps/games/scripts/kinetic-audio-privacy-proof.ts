import assert from 'node:assert/strict';
import type { Page, Route } from 'playwright';
import { audioTelemetryRoute } from './kinetic-audio-privacy.ts';

export async function audioPrivacyProof(page: Page, origin: string) {
  let intercepted = 0;
  const fallback = (route: Route) => {
    intercepted++;
    return route.fulfill({ status: 204, body: '' });
  };
  await page.addInitScript((pattern) => {
    document.addEventListener('securitypolicyviolation', (event) => {
      if (new RegExp(pattern).test(event.blockedURI)) document.documentElement.dataset.audioTelemetryBlocked = 'true';
    });
  }, audioTelemetryRoute.source);
  await page.route(audioTelemetryRoute, fallback);
  try {
    assert.equal((await page.goto(origin + '/games/'))?.status(), 200);
    await page.waitForFunction(() => document.documentElement.dataset.audioTelemetryBlocked === 'true');
    assert.equal(await page.locator('meta[data-audio-test-privacy]').count(), 1);
    assert.equal(intercepted, 0, 'CSP blocks telemetry before the fallback can receive a network request');
    return { passed: true, method: 'Native CSP blocks the real analytics script before network delivery' };
  } finally {
    await page.unroute(audioTelemetryRoute, fallback);
  }
}
