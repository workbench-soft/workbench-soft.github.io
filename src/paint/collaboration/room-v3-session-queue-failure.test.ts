import { expect, it, vi } from 'vitest';
import { getEditorStatus } from './editor-status';
import { v2Layer } from './document-v2-fixture';
import { openRejectedCopy } from './room-v3-rejected-copy-fixture';
import { lostNetwork } from './room-v3-session-network-fixture';

it('turns an overlapped stroke into the rejected draft and sends the later ones after it is discarded', async () => {
  const f = await lostNetwork();
  await f.cut();
  for (const index of [0, 1, 2]) await f.draw(index, 10 + index);
  f.peer(1, 77);
  await f.reopen();
  expect(f.session.status()).toMatchObject({ phase: 'ready', rejected: true, queued: 1, waiting: 2, canDraw: false });
  expect(f.pixels(), 'The peer pixel shows, and so does the later stroke').toEqual([
    10, 77, 12, 128, 128, 128, 128, 128,
  ]);
  expect(f.requests).toHaveLength(1);
  await expect(f.draw(4, 9)).rejects.toMatchObject({ code: 'conflict' });
  await f.session.close();

  const copy = await openRejectedCopy(f);
  const port = getEditorStatus(copy.target);
  expect(port.getSnapshot()).toMatchObject({ error: 'rejected-copy', pendingOperations: 2 });
  const { layers } = copy.attachV3.mock.calls[0]![0].document;
  expect([0, 1, 2].map((index) => layers[0]!.pixels[index * 4])).toEqual([10, 11, 12]);
  await port.discardRejected!();
  copy.storage.close();
  await f.reopen();
  expect(f.session.status()).toMatchObject({ phase: 'ready', rejected: false, waiting: 0 });
  expect(f.pixels()).toEqual([10, 77, 12, 128, 128, 128, 128, 128]);
  expect(f.operations()).toHaveLength(3);
  await f.session.close();
});

it('keeps the strokes of a revoked member on the device without a request', async () => {
  const f = await lostNetwork();
  await f.cut();
  await f.draw(0, 10);
  f.revoke();
  f.back();
  f.events.dispatchEvent(new Event('online'));
  await f.phase('blocked');
  expect(f.session.status()).toMatchObject({ error: 'access', canDraw: false, offline: false, waiting: 1 });
  await expect(f.draw(1, 11)).rejects.toBeDefined();
  expect(f.requests).toHaveLength(0);
  await f.session.close();
  const copy = await openRejectedCopy(f);
  expect(copy.attachV3.mock.calls[0]![0].document.layers[0]!.pixels[0]).toBe(10);
  await copy.recovery.leave();
  copy.storage.close();
});

it('refuses a stroke of an expired member, and each command that needs a confirmed revision', async () => {
  const f = await lostNetwork();
  await f.cut();
  const basis = { epoch: 1, revision: 1 };
  const fields = [{ layerId: v2Layer, field: 'opacity' as const, value: 0.5 }];
  const refused = [
    f.session.layers({ ...basis, fields }),
    f.session.edit({ ...basis, target: { kind: 'composition' }, correction: null }),
    f.session.document({ ...basis, kind: 'delete', edit: { remove: [v2Layer] } }),
    f.session.undo(),
    f.session.checkpoint(),
    f.session.listGenerations(),
  ];
  for (const command of refused) await expect(command).rejects.toMatchObject({ code: 'conflict' });
  const now = Date.now();
  const clock = vi.spyOn(Date, 'now').mockReturnValue(now + 86_400_000);
  await expect(f.draw(0, 10)).rejects.toMatchObject({ code: 'access' });
  clock.mockRestore();
  expect(f.session.status().queued).toBe(0);
  await f.session.close();
});

it('says that the storage is full, keeps the older strokes and opens again after they are sent', async () => {
  const f = await lostNetwork();
  await f.cut();
  await f.draw(0, 10);
  const full = vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(() => {
    throw new DOMException('Disk is full', 'QuotaExceededError');
  });
  await expect(f.draw(1, 11)).rejects.toMatchObject({ code: 'storage' });
  full.mockRestore();
  expect(f.session.status()).toMatchObject({ full: true, canDraw: false, waiting: 1, phase: 'offline' });
  expect(f.pixels()).toEqual([10, 128, 128, 128, 128, 128, 128, 128]);
  await f.online();
  expect(f.session.status()).toMatchObject({ full: false, canDraw: true, waiting: 0 });
  expect(await f.draw(1, 11)).toBe(true);
  await f.session.close();
});
