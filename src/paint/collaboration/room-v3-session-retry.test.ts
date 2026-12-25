import { afterEach, expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import type { TestRoomSocket } from './room-session-socket-fixture';

async function lostNetwork() {
  const f = await v3SessionServiceFixture();
  const sockets: TestRoomSocket[] = [];
  const waits: { run: () => void; delay: number }[] = [];
  const events = new EventTarget();
  const { websocket, fetch } = f.options;
  let down = false;
  const session = await openRoomV3Session({
    ...f.options,
    events,
    fetch: async (...request) => {
      if (down) throw new TypeError('Failed to fetch');
      return fetch!(...request);
    },
    websocket(url, protocols) {
      sockets.push(websocket!(url, protocols) as TestRoomSocket);
      return sockets.at(-1)!;
    },
    scheduler: {
      schedule: (run, delay) => waits.push({ run, delay }),
      cancel: (id) => void (waits[Number(id) - 1]!.run = () => {}),
    },
  });
  await session.connect();
  const cut = async () => {
    down = true;
    sockets.at(-1)!.remoteClose();
    await vi.waitFor(() => expect(session.status().phase).toBe('offline'));
  };
  const phase = (expected: string) => vi.waitFor(() => expect(session.status().phase).toBe(expected));
  return { ...f, session, events, waits, cut, phase, back: () => void (down = false) };
}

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
