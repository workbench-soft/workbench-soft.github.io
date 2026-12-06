import type { BrowserContext } from 'playwright';
import { expect, it } from 'vitest';
import { controlAudioContext } from './kinetic-audio-context-lifecycle.ts';
import type { AudioPrivacyGuard } from './kinetic-audio-privacy-routing.ts';
import type { AudioTransport } from './kinetic-audio-transport.ts';

function fixture() {
  const events: string[] = [],
    hooks = new Map<string, () => Promise<void>>();
  const state = { closed: false, offline: true };
  const step = async (name: string) => {
    events.push(name);
    await hooks.get(name)?.();
  };
  const context = { setOffline: (offline: boolean) => step('native:' + offline), close: () => step('native:close') };
  const guard = {
    pause: () => step('unroute'),
    resume: () => step('route'),
    verify: () => {
      events.push('verify');
    },
  };
  const transport = {
    setOffline: async (offline: boolean) => {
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
  controlAudioContext(context as unknown as BrowserContext, guard as AudioPrivacyGuard, transport);
  return { context, events, hooks, state };
}

it.each(['route', 'native:false'])('closing during pending %s prevents reopening and disposes once', async (stage) => {
  const f = fixture(),
    gate = Promise.withResolvers<void>(),
    entered = Promise.withResolvers<void>();
  f.hooks.set(stage, () => {
    entered.resolve();
    return gate.promise;
  });
  const rejected = f.context.setOffline(false).catch((error: unknown) => error);
  await entered.promise;
  const closed = f.context.close();
  expect(f.context.close()).toBe(closed);
  gate.resolve();
  expect(await rejected).toHaveProperty('message', 'The audio test context closed during reconnect');
  await closed;
  expect(f.events).not.toContain('open');
  expect(f.events.slice(-4)).toEqual(['cut', 'native:close', 'transport:close', 'verify']);
  expect(f.state).toEqual({ offline: true, closed: true });
  await expect(f.context.setOffline(false)).rejects.toThrow('closing');
  expect(f.events.filter((event) => event === 'native:close')).toHaveLength(1);
});

it('rejects queued reconnect when close is requested before the transition starts', async () => {
  const f = fixture();
  const rejected = f.context.setOffline(false).catch((error: unknown) => error);
  const closed = f.context.close();
  expect(await rejected).toHaveProperty('message', 'The audio test context is closing');
  await closed;
  expect(f.events).toEqual(['native:close', 'transport:close', 'verify']);
});

it('drains an in-flight offline cut before native disposal and cannot run the queued reconnect', async () => {
  const f = fixture(),
    gate = Promise.withResolvers<void>(),
    entered = Promise.withResolvers<void>();
  f.hooks.set('cut', () => {
    entered.resolve();
    return gate.promise;
  });
  const offline = f.context.setOffline(true);
  await entered.promise;
  const rejected = f.context.setOffline(false).catch((error: unknown) => error);
  const closed = f.context.close();
  expect(f.events).toEqual(['cut']);
  gate.resolve();
  await offline;
  expect(await rejected).toHaveProperty('message', 'The audio test context is closing');
  await closed;
  expect(f.events).toEqual(['cut', 'native:true', 'unroute', 'native:close', 'transport:close', 'verify']);
});
