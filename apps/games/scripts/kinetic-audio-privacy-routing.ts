import assert from 'node:assert/strict';
import type { BrowserContext, Route } from 'playwright';

export const audioTelemetryRoute =
  /^https?:\/\/(?:[^/]*\.)?cloudflareinsights\.com(?::\d+)?(?:\/|$)|^https?:\/\/[^/]+\/cdn-cgi\/rum(?:[/?]|$)/;
const marker = 'x-kinetic-audio-privacy';

export async function audioPrivacyRouting(context: BrowserContext) {
  let active = false;
  let intercepted = 0;
  let localResponses = 0;
  let unguardedResponses = 0;
  const handler = (route: Route) => {
    intercepted++;
    return route.fulfill({
      status: route.request().method() === 'GET' ? 200 : 204,
      contentType: 'application/javascript',
      headers: { [marker]: 'blocked', 'cache-control': 'no-store' },
      body: '',
    });
  };
  context.on('response', (response) => {
    if (!audioTelemetryRoute.test(response.url())) return;
    if (response.headers()[marker] === 'blocked') localResponses++;
    else unguardedResponses++;
  });
  const guard = {
    stats: () => ({ active, intercepted, localResponses, unguardedResponses }),
    verify: () => assert.equal(unguardedResponses, 0, 'Every telemetry response must come from the local guard'),
    async resume() {
      if (active) return;
      await context.route(audioTelemetryRoute, handler);
      active = true;
    },
    async pause() {
      if (!active) return;
      active = false;
      await context.unroute(audioTelemetryRoute, handler);
    },
  };
  await guard.resume();
  return guard;
}

export type AudioPrivacyGuard = Awaited<ReturnType<typeof audioPrivacyRouting>>;
