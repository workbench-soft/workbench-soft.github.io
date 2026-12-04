import { EventEmitter } from 'node:events';
import type { BrowserContext, Route } from 'playwright';
import { expect, it, vi } from 'vitest';
import { audioPrivacyRouting, audioTelemetryRoute } from './kinetic-audio-privacy-routing.ts';

function contextFixture() {
  type Registration = (pattern: RegExp, handler: (route: Route) => Promise<void>) => Promise<void>;
  const context = Object.assign(new EventEmitter(), {
    route: vi.fn<Registration>().mockResolvedValue(undefined),
    unroute: vi.fn<Registration>().mockResolvedValue(undefined),
  });
  return context;
}

it('registers before returning, locally fulfills every method, and removes only its own handler', async () => {
  const context = contextFixture();
  const guard = await audioPrivacyRouting(context as unknown as BrowserContext);
  const [pattern, handler] = context.route.mock.calls[0]!;
  expect(pattern).toBe(audioTelemetryRoute);
  expect(guard.stats().active).toBe(true);
  for (const method of ['GET', 'POST', 'HEAD']) {
    const fulfill = vi.fn<Route['fulfill']>().mockResolvedValue(undefined);
    await handler({ request: () => ({ method: () => method }), fulfill } as unknown as Route);
    expect(fulfill).toHaveBeenCalledWith(
      expect.objectContaining({
        status: method === 'GET' ? 200 : 204,
        body: '',
        headers: expect.objectContaining({ 'x-kinetic-audio-privacy': 'blocked' }),
      }),
    );
  }
  await guard.pause();
  expect(context.unroute).toHaveBeenCalledExactlyOnceWith(pattern, handler);
  expect(guard.stats()).toMatchObject({ active: false, intercepted: 3, unguardedResponses: 0 });
  await guard.resume();
  expect(context.route).toHaveBeenCalledTimes(2);
  await guard.resume();
  expect(context.route).toHaveBeenCalledTimes(2);
});

it('rejects an unguarded telemetry response, while retaining normal application responses', async () => {
  const context = contextFixture();
  const guard = await audioPrivacyRouting(context as unknown as BrowserContext);
  const response = (url: string, headers = {}) => context.emit('response', { url: () => url, headers: () => headers });
  response('https://local.test/games/kinetic/');
  response('https://local.test/cdn-cgi/rum', { 'x-kinetic-audio-privacy': 'blocked' });
  expect(guard.stats()).toMatchObject({ localResponses: 1, unguardedResponses: 0 });
  expect(guard.verify).not.toThrow();
  response('https://local.test/cdn-cgi/rum');
  expect(guard.verify).toThrow('Every telemetry response must come from the local guard');
});
