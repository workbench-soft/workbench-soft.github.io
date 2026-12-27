import { expect, it, vi } from 'vitest';
import { OutboxRecovery } from './outbox-recovery.ts';

function fixture() {
  const key = {};
  const close = vi.fn<() => void>();
  const open = vi.fn<() => Promise<{ close: () => void }>>().mockResolvedValue({ close });
  const disconnect = vi.fn<() => void>();
  const load = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
  const create = (_storage: { close: () => void }, failed: () => void) => ({ load, disconnect, failed });
  const recovery = new OutboxRecovery<ReturnType<typeof create>>();
  const prepare = (editor = key) => recovery.prepare(editor, open, create);
  return { key, close, open, disconnect, load, recovery, prepare };
}

it('retries a blocked database open on reconnect and reuses the recovered controller', async () => {
  const { key, open, recovery, prepare, load } = fixture();
  open.mockRejectedValueOnce(new Error('blocked'));
  await expect(prepare()).rejects.toThrow('blocked');
  expect(recovery.failed(key)).toBe(true);
  await prepare();
  await prepare();
  expect(recovery.failed(key)).toBe(false);
  expect(open).toHaveBeenCalledTimes(2);
  expect(load).toHaveBeenCalledOnce();
});

it('reopens failed storage once and ignores late errors from the detached controller', async () => {
  const { key, open, close, load, disconnect, recovery, prepare } = fixture();
  await prepare();
  const old = recovery.get(key)!;
  old.failed();
  await Promise.all([prepare(), prepare()]);
  expect(disconnect).toHaveBeenCalledOnce();
  expect(close).toHaveBeenCalledOnce();
  expect(open).toHaveBeenCalledTimes(2);
  expect(load).toHaveBeenCalledTimes(2);
  expect(recovery.get(key)).not.toBe(old);
  old.failed();
  expect(recovery.failed(key)).toBe(false);
});

it('keeps another editor intact when reading one queue fails', async () => {
  const { key, load, recovery, prepare } = fixture();
  const other = {};
  await prepare(other);
  const active = recovery.get(other);
  load.mockRejectedValueOnce(new Error('unavailable'));
  await expect(prepare()).rejects.toThrow('unavailable');
  expect(recovery.failed(key)).toBe(true);
  await prepare();
  await prepare(other);
  expect(recovery.get(other)).toBe(active);
  expect(load).toHaveBeenCalledTimes(3);
});
