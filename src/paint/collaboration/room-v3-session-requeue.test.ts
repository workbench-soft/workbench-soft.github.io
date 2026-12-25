import { expect, it, vi } from 'vitest';
import { lostNetwork } from './room-v3-session-network-fixture';

type Fixture = Awaited<ReturnType<typeof lostNetwork>>;
const commit = (body: string) => JSON.parse(body) as { id: string; expectedRevision: number };

/** The stroke is saved as an exact request that never reached the service. */
async function lostRequest(f: Fixture, act: () => Promise<unknown>) {
  f.drop();
  expect(await act().catch(({ code }: { code: string }) => code)).toMatch(/queued|network/);
  await f.phase('offline');
}

it('joins a lost stroke with a peer stroke on other pixels, after a killed tab', async () => {
  const f = await lostNetwork();
  await lostRequest(f, () => f.draw(0, 10));
  await f.draw(1, 11);
  const journal = await f.journal();
  const { id } = (await journal.read())!.draft.commit;
  f.peer(5, 77);
  await f.reopen();
  expect(f.session.status()).toMatchObject({ phase: 'ready', rejected: false, waiting: 0, error: null });
  expect(f.pixels()).toEqual([10, 11, 128, 128, 128, 77, 128, 128]);
  expect(f.requests.map(commit).map(({ id: sent, expectedRevision }) => [sent === id, expectedRevision])).toEqual([
    [true, 1],
    [true, 2],
    [false, 3],
  ]);
  expect(f.operations().filter((operation) => operation.id === id)).toHaveLength(1);
  await f.session.undo();
  await f.session.undo();
  expect(f.pixels()).toEqual([128, 128, 128, 128, 128, 77, 128, 128]);
  journal.close();
  await f.session.close();
});

it('keeps the exact request as the rejected draft when a peer painted on its pixels', async () => {
  const f = await lostNetwork();
  await lostRequest(f, () => f.draw(0, 10));
  await f.draw(1, 11);
  const journal = await f.journal();
  const { draft } = (await journal.read())!;
  f.peer(0, 77);
  await f.reopen();
  expect(f.session.status()).toMatchObject({ phase: 'ready', rejected: true, queued: 1, waiting: 2 });
  expect(await journal.read()).toMatchObject({ draft, rejected: true });
  expect(f.pixels()).toEqual([77, 11, 128, 128, 128, 128, 128, 128]);
  expect(f.requests).toHaveLength(1);
  journal.close();
  await f.session.close();
});

it('sends an online stroke again when a peer saved just before it, and does the same for Undo', async () => {
  const f = await lostNetwork();
  f.beforeCommit(() => f.peer(5, 77));
  expect(await f.draw(0, 10)).toBe(true);
  expect(f.pixels()).toEqual([10, 128, 128, 128, 128, 77, 128, 128]);
  f.beforeCommit(() => f.peer(6, 78, 90));
  expect(await f.session.undo()).toBe(true);
  expect(f.pixels()).toEqual([128, 128, 128, 128, 128, 77, 78, 128]);
  expect(f.requests).toHaveLength(4);
  expect(f.session.status()).toMatchObject({ rejected: false, waiting: 0, canRedo: true });
  await f.session.close();
});

it('pauses after 5 refusals in a row and keeps the stroke', async () => {
  const f = await lostNetwork();
  let peer = 100;
  f.beforeCommit(() => {
    f.peer(5, peer, (peer += 2));
    return true;
  });
  expect(await f.draw(0, 10)).toBe('queued');
  expect(f.requests).toHaveLength(5);
  expect(f.session.status()).toMatchObject({ phase: 'offline', error: 'network', waiting: 1 });
  f.beforeCommit(() => {});
  await f.online();
  await vi.waitFor(() => expect(f.session.status().waiting).toBe(0));
  expect(f.pixels()[0]).toBe(10);
  await f.session.close();
});
