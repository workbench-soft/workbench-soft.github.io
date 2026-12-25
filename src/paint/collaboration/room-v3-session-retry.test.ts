import { afterEach, expect, it, vi } from 'vitest';
import { lostNetwork } from './room-v3-session-network-fixture';

afterEach(() => vi.restoreAllMocks());

it('connects again by itself, with longer waits while the network stays away', async () => {
  const f = await lostNetwork();
  await f.cut();
  for (const delay of [1000, 2000, 4000]) {
    await vi.waitFor(() => expect(f.waits.at(-1)!.delay).toBe(delay));
    if (delay === 4000) f.back();
    f.waits.at(-1)!.run();
  }
  await f.phase('ready');
  expect(f.session.status().error).toBeNull();
  await f.cut();
  await vi.waitFor(() => expect(f.waits.at(-1)!.delay, 'A new loss starts with the short wait').toBe(1000));
  await f.session.close();
});

it('connects at once when the browser reports a network', async () => {
  const f = await lostNetwork();
  await f.cut();
  f.back();
  f.events.dispatchEvent(new Event('online'));
  await f.phase('ready');
  await f.session.close();
});

it('leaves a revoked or closed room alone', async () => {
  const f = await lostNetwork();
  f.revoke();
  await f.phase('blocked');
  f.events.dispatchEvent(new Event('online'));
  expect(f.session.status().phase).toBe('blocked');
  const waits = f.waits.length;
  await f.session.close();
  f.events.dispatchEvent(new Event('online'));
  expect(f.waits).toHaveLength(waits);
  expect(f.session.status().phase).toBe('closed');
});

it('goes offline at once when the browser reports that the network is gone', async () => {
  const f = await lostNetwork();
  f.events.dispatchEvent(new Event('offline'));
  expect(f.session.status()).toMatchObject({ phase: 'offline', error: 'network', canDraw: true });
  await f.online();
  await f.session.close();
});
