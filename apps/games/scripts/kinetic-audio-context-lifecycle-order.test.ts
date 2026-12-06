import { EventEmitter } from 'node:events';
import type { BrowserContext } from 'playwright';
import { expect, it } from 'vitest';
import { controlAudioContext } from './kinetic-audio-context-lifecycle.ts';
import { audioPrivacyRouting } from './kinetic-audio-privacy-routing.ts';
import type { AudioTransport } from './kinetic-audio-transport.ts';

async function fixture() {
  const events: string[] = [],
    hooks = new Map<string, () => Promise<void>>();
  const state = { offline: false, closed: false, routed: false };
  const step = async (name: string) => {
    events.push(name);
    await hooks.get(name)?.();
  };
  const context = Object.assign(new EventEmitter(), {
    route: async () => {
      state.routed = true;
      await step('route');
    },
    unroute: async () => {
      state.routed = false;
      await step('unroute');
    },
    setOffline: (offline: boolean) => step('native:' + offline),
    close: () => step('native:close'),
  });
  const transport = {
    setOffline: async (offline: boolean) => {
      if (!offline && !state.routed) throw new Error('Unguarded reconnect');
      state.offline = offline;
      await step(offline ? 'cut' : 'open');
    },
    stats: () => ({ closed: state.closed }),
    close: async () => {
      state.closed = true;
      state.offline = true;
      await step('transport:close');
    },
  } as unknown as AudioTransport;
  const guard = await audioPrivacyRouting(context as unknown as BrowserContext);
  controlAudioContext(context as unknown as BrowserContext, guard, transport);
  events.length = 0;
  return { context, guard, events, hooks, state };
}

it('serializes queued offline/online changes and waits for the cut before removing interception', async () => {
  const f = await fixture(),
    cut = Promise.withResolvers<void>(),
    entered = Promise.withResolvers<void>();
  f.hooks.set('cut', () => {
    entered.resolve();
    return cut.promise;
  });
  const offline = f.context.setOffline(true);
  await entered.promise;
  const online = f.context.setOffline(false);
  await Promise.resolve();
  expect(f.events).toEqual(['cut']);
  expect(f.state.routed).toBe(true);
  cut.resolve();
  await Promise.all([offline, online]);
  expect(f.events).toEqual(['cut', 'native:true', 'unroute', 'route', 'native:false', 'open']);
  expect(f.state).toEqual({ offline: false, closed: false, routed: true });
  await f.context.close();
});

it('waits for route installation and native online acknowledgement before reconnecting', async () => {
  const f = await fixture(),
    route = Promise.withResolvers<void>(),
    native = Promise.withResolvers<void>();
  const entered = Promise.withResolvers<void>(),
    nativeEntered = Promise.withResolvers<void>();
  await f.context.setOffline(true);
  f.events.length = 0;
  f.hooks.set('route', () => {
    entered.resolve();
    return route.promise;
  });
  f.hooks.set('native:false', () => {
    nativeEntered.resolve();
    return native.promise;
  });
  const online = f.context.setOffline(false);
  await entered.promise;
  expect(f.events).toEqual(['route']);
  expect(f.state.offline).toBe(true);
  route.resolve();
  await nativeEntered.promise;
  expect(f.events).toEqual(['route', 'native:false']);
  expect(f.state.offline).toBe(true);
  native.resolve();
  await online;
  expect(f.events).toEqual(['route', 'native:false', 'open']);
  await f.context.close();
});
