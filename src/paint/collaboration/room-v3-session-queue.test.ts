import { expect, it, vi } from 'vitest';
import { v2Peer } from './document-v2-fixture';
import { lostNetwork } from './room-v3-session-network-fixture';

const drawThree = async (f: Awaited<ReturnType<typeof lostNetwork>>) => {
  for (const index of [0, 1, 2]) expect(await f.draw(index, 10 + index)).toBe('queued');
};

it('keeps 3 strokes visible offline and through a killed tab, then joins them with a peer stroke', async () => {
  const f = await lostNetwork();
  await f.cut();
  await drawThree(f);
  expect(f.pixels()).toEqual([10, 11, 12, 128, 128, 128, 128, 128]);
  expect(f.session.status()).toMatchObject({ phase: 'offline', queued: 3, waiting: 3, canDraw: true, canUndo: false });
  expect(f.requests).toHaveLength(0);
  const journal = await f.journal();
  const ids = (await journal.readQueue()).map(({ id }) => id);
  f.peer(5, 77);
  await f.reopen();
  expect(f.session.status()).toMatchObject({ phase: 'ready', pending: false, queued: 0, error: null });
  const joined = [10, 11, 12, 128, 128, 77, 128, 128];
  expect(f.pixels()).toEqual(joined);
  expect(f.requests.map((body) => JSON.parse(body).id)).toEqual(ids);
  expect(f.operations().map(({ id }) => id)).toEqual([f.operations()[0]!.id, ...ids]);
  expect([await journal.readQueue(), await journal.queueBase(1)]).toEqual([[], undefined]);

  for (const expected of [
    [10, 11, 128, 128, 128, 77, 128, 128],
    [10, 128, 128, 128, 128, 77, 128, 128],
    [128, 128, 128, 128, 128, 77, 128, 128],
  ]) {
    expect(await f.session.undo()).toBe(true);
    expect(f.pixels()).toEqual(expected);
  }
  expect(f.session.status().canUndo).toBe(false);
  for (let count = 0; count < 3; count++) await f.session.redo();
  expect(f.pixels()).toEqual(joined);
  expect(f.operations().filter(({ author }) => author === v2Peer)).toHaveLength(1);
  journal.close();
  await f.session.close();
});

it('repeats the exact request after a lost reply and adds no stroke twice', async () => {
  const f = await lostNetwork();
  await f.cut();
  await drawThree(f);
  f.loseResponse();
  f.back();
  f.events.dispatchEvent(new Event('online'));
  await vi.waitFor(() => expect(f.requests).toHaveLength(1));
  await f.phase('offline');
  expect(f.pixels()).toEqual([10, 11, 12, 128, 128, 128, 128, 128]);
  expect(f.session.status().waiting).toBe(3);
  expect(await f.draw(3, 13)).toBe('queued');
  await f.online();
  expect(f.requests).toHaveLength(5);
  expect(f.requests[1]).toBe(f.requests[0]);
  expect(f.operations()).toHaveLength(4);
  expect(f.pixels()).toEqual([10, 11, 12, 13, 128, 128, 128, 128]);
  await f.session.close();
});

it('keeps a stroke that ends after the connection dropped, over an older stroke', async () => {
  const f = await lostNetwork();
  const first = f.draw(0, 10);
  expect(f.session.status(), 'A stroke is unsaved from its first moment').toMatchObject({ pending: true, waiting: 1 });
  expect(await first).toBe(true);
  const { revision } = f.session.status();
  await f.cut();
  expect(f.session.status()).toMatchObject({ revision, offline: true, accepts: true });
  expect(await f.draw(0, 20)).toBe('queued');
  expect(await f.draw(0, 30)).toBe('queued');
  expect(await f.draw(0, 30), 'The same pixels are no stroke').toBe(false);
  await f.online();
  expect(f.pixels()[0]).toBe(30);
  expect(f.operations()).toHaveLength(3);
  await f.session.undo();
  expect(f.pixels()[0]).toBe(20);
  await f.session.close();
});
