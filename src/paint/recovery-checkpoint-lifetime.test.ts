import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { recoveryFixture } from './recovery-fixture';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('Recovery checkpoint lifetime', () => {
  it('discards a queued save invalidated before it can encode', async () => {
    const { autosave, context, put, encode } = recoveryFixture();
    let release!: () => void;
    const blocked = autosave.enqueue(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    const saving = autosave.flush();
    await Promise.resolve();
    context.ready = false;
    autosave.reset();
    release();
    await blocked;
    expect(await saving).toBe(false);
    expect(encode).not.toHaveBeenCalled();
    expect(put).not.toHaveBeenCalled();
    expect(autosave.current()).toBe(false);
  });

  it('discards encoding that outlives the storage connection', async () => {
    const { autosave, context, put, release, encodingStarted } = recoveryFixture(true);
    const saving = autosave.flush();
    await encodingStarted;
    context.ready = false;
    autosave.reset();
    context.ready = true;
    autosave.schedule();
    release();
    expect(await saving).toBe(false);
    expect(put).not.toHaveBeenCalled();
    expect(autosave.current()).toBe(false);
    expect(vi.getTimerCount()).toBe(1);
    await vi.runAllTimersAsync();
    expect(put).toHaveBeenCalledOnce();
    expect(autosave.current()).toBe(true);
  });

  it.each(['resolve', 'reject'] as const)(
    'ignores obsolete write %s after reconnect and retries the same state',
    async (outcome) => {
      const { autosave, context, put, status, error } = recoveryFixture();
      let started!: () => void;
      let finish!: () => void;
      const writing = new Promise<void>((resolve) => {
        started = resolve;
      });
      put.mockImplementationOnce(() => {
        started();
        return new Promise<void>((resolve, reject) => {
          finish = () => (outcome === 'resolve' ? resolve() : reject(Error('Old connection failed')));
        });
      });
      const saving = autosave.flush();
      await writing;
      context.ready = false;
      autosave.reset();
      context.ready = true;
      autosave.schedule();
      finish();
      expect(await saving).toBe(false);
      expect(autosave.current()).toBe(false);
      expect(error).not.toHaveBeenCalled();
      expect(status.mock.calls.some(([message]) => message.startsWith('Saved locally:'))).toBe(false);
      expect(vi.getTimerCount()).toBe(1);
      await vi.runAllTimersAsync();
      expect(put).toHaveBeenCalledTimes(2);
      expect(autosave.current()).toBe(true);
      expect(status).toHaveBeenLastCalledWith('Saved locally: Ink. Original and undo/redo retained.');
    },
  );
});
