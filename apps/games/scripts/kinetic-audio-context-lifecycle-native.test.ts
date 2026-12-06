import { EventEmitter } from 'node:events';
import type { BrowserContext } from 'playwright';
import { expect, it } from 'vitest';
import { controlAudioContext } from './kinetic-audio-context-lifecycle.ts';
import { audioPrivacyRouting } from './kinetic-audio-privacy-routing.ts';

it('keeps the Chromium/WebKit guard installed across native offline changes', async () => {
  const events: string[] = [];
  const context = Object.assign(new EventEmitter(), {
    route: async () => {
      events.push('route');
    },
    unroute: async () => {
      events.push('unroute');
    },
    setOffline: async (offline: boolean) => {
      events.push('native:' + offline);
    },
    close: async () => {
      events.push('native:close');
    },
  });
  const guard = await audioPrivacyRouting(context as unknown as BrowserContext);
  controlAudioContext(context as unknown as BrowserContext, guard);
  expect(events).toEqual(['route']);
  await context.setOffline(true);
  await context.setOffline(false);
  expect(events).toEqual(['route', 'native:true', 'native:false']);
  expect(guard.stats().active).toBe(true);
  await context.close();
  expect(events).toEqual(['route', 'native:true', 'native:false', 'native:close']);
});
