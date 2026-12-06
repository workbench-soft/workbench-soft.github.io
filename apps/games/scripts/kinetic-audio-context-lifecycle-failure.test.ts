import { EventEmitter } from 'node:events';
import type { BrowserContext } from 'playwright';
import { expect, it } from 'vitest';
import { controlAudioContext } from './kinetic-audio-context-lifecycle.ts';
import { audioPrivacyRouting } from './kinetic-audio-privacy-routing.ts';
import type { AudioTransport } from './kinetic-audio-transport.ts';

async function fixture() {
  const events: string[] = [],
    failures = new Set<string>();
  const state = { offline: false, closed: false, routed: false };
  const step = async (name: string) => {
    events.push(name);
    if (failures.delete(name)) throw new Error(name);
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
  return { context, events, failures, state, guard };
}

it('keeps interception installed and transport cut when native offline fails', async () => {
  const f = await fixture();
  f.failures.add('native:true');
  await expect(f.context.setOffline(true)).rejects.toThrow('native:true');
  expect(f.events).toEqual(['cut', 'native:true', 'cut']);
  expect(f.state).toEqual({ offline: true, closed: false, routed: true });
  await f.context.setOffline(false);
  expect(f.events.slice(-2)).toEqual(['native:false', 'open']);
  await f.context.close();
});

it.each(['route', 'native:false'])(
  'keeps reconnect closed when %s fails and permits a guarded retry',
  async (stage) => {
    const f = await fixture();
    await f.context.setOffline(true);
    f.events.length = 0;
    f.failures.add(stage);
    await expect(f.context.setOffline(false)).rejects.toThrow(stage);
    expect(f.state.offline).toBe(true);
    expect(f.events).not.toContain('open');
    expect(f.events.at(-1)).toBe('cut');
    await f.context.setOffline(false);
    expect(f.events.slice(-2)).toEqual(['native:false', 'open']);
    expect(f.guard.stats().active).toBe(true);
    await f.context.close();
  },
);

it('reinstalls the actual guard after unroute removes its handler and then rejects', async () => {
  const f = await fixture();
  f.failures.add('unroute');
  await expect(f.context.setOffline(true)).rejects.toThrow('unroute');
  expect(f.state).toEqual({ offline: true, closed: false, routed: false });
  expect(f.guard.stats().active).toBe(false);
  f.events.length = 0;
  await f.context.setOffline(false);
  expect(f.events).toEqual(['route', 'native:false', 'open']);
  await f.context.close();
});

it('still closes the transport if native context disposal fails', async () => {
  const f = await fixture();
  f.failures.add('native:close');
  await expect(f.context.close()).rejects.toThrow('native:close');
  expect(f.events).toEqual(['native:close', 'transport:close']);
  expect(f.state.closed).toBe(true);
});
