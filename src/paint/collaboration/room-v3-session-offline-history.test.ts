import { expect, it } from 'vitest';
import { v2Peer } from './document-v2-fixture';
import { lostNetwork } from './room-v3-session-network-fixture';

const gray = 128;

it('undoes and redoes own strokes without a connection, saved and unsaved ones', async () => {
  const f = await lostNetwork();
  await f.draw(0, 10);
  await f.cut();
  expect(f.session.status()).toMatchObject({ canUndo: true, canRedo: false });
  await f.draw(1, 11);
  expect(await f.session.undo()).toBe('queued');
  expect(await f.session.undo()).toBe('queued');
  expect(f.pixels()).toEqual(Array(8).fill(gray));
  expect(f.session.status()).toMatchObject({ waiting: 3, canUndo: false, canRedo: true });
  await expect(f.session.undo()).rejects.toMatchObject({ code: 'conflict' });
  expect(await f.session.redo()).toBe('queued');
  expect(f.pixels()).toEqual([10, ...Array(7).fill(gray)]);
  f.peer(5, 77);
  await f.reopen();
  expect(f.session.status()).toMatchObject({ phase: 'ready', waiting: 0, canUndo: true, canRedo: true, error: null });
  expect(f.pixels()).toEqual([10, gray, gray, gray, gray, 77, gray, gray]);
  expect(f.requests).toHaveLength(5);
  await f.session.redo();
  expect(f.pixels()).toEqual([10, 11, gray, gray, gray, 77, gray, gray]);
  expect(f.operations().filter(({ author }) => author === v2Peer)).toHaveLength(1);
  await f.session.close();
});

it('a new stroke without a connection ends Redo, as it does online', async () => {
  const f = await lostNetwork();
  await f.cut();
  await f.draw(0, 10);
  await f.session.undo();
  await f.draw(1, 11);
  expect(f.session.status()).toMatchObject({ canUndo: true, canRedo: false });
  await f.online();
  expect(f.session.status()).toMatchObject({ canUndo: true, canRedo: false, waiting: 0 });
  expect(f.pixels()).toEqual([gray, 11, ...Array(6).fill(gray)]);
  await f.session.close();
});

it.each([
  ['another color', 77],
  ['the same color', 10],
])('drops an Undo when a peer painted the pixel in %s', async (_name, value) => {
  const f = await lostNetwork();
  await f.draw(0, 10);
  await f.cut();
  await f.session.undo();
  await f.draw(2, 12);
  expect(f.pixels().slice(0, 3)).toEqual([gray, gray, 12]);
  f.peer(0, value);
  await f.reopen();
  expect(f.session.status()).toMatchObject({ phase: 'ready', waiting: 0, rejected: false });
  expect(f.pixels().slice(0, 3)).toEqual([value, gray, 12]);
  expect(f.requests).toHaveLength(2);
  await f.session.close();
});

it('takes one step for 2 fast presses of Undo', async () => {
  const f = await lostNetwork();
  await f.cut();
  await f.draw(0, 10);
  await f.draw(1, 11);
  const presses = await Promise.allSettled([f.session.undo(), f.session.undo()]);
  expect(presses.map(({ status }) => status)).toEqual(['fulfilled', 'rejected']);
  expect(f.pixels().slice(0, 2)).toEqual([10, gray]);
  await f.session.close();
});
