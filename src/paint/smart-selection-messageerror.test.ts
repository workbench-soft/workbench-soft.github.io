import { describe, expect, it } from 'vitest';
import { smartSessionFixture } from './smart-selection-fixture';

describe('Paint Smart Selection message failures', () => {
  it('releases the worker and pending timer immediately, and allows a fresh retry', () => {
    const f = smartSessionFixture();
    f.start();
    const oldWorker = f.workers[0];
    oldWorker.onmessageerror!();
    expect(oldWorker.terminate).toHaveBeenCalledOnce();
    expect(oldWorker.onmessageerror).toBeNull();
    expect(f.timers.size).toBe(0);
    expect(f.ports.pending).toHaveBeenLastCalledWith(false);
    expect(f.ports.say).toHaveBeenLastCalledWith(expect.stringContaining('Could not read the recognition result.'));
    expect(f.result).not.toHaveBeenCalled();
    f.start();
    expect(f.workers).toHaveLength(2);
    expect(f.ports.pixels).toHaveBeenCalledTimes(2);
  });

  it('isolates a saved message error callback from a superseded worker', () => {
    const f = smartSessionFixture();
    f.start();
    const oldWorker = f.workers[0];
    const oldError = oldWorker.onmessageerror!;
    f.start();
    expect(f.workers).toHaveLength(2);
    expect(oldWorker.terminate).toHaveBeenCalledOnce();
    expect(oldWorker.onmessageerror).toBeNull();
    oldError();
    expect(f.workers[1].terminate).not.toHaveBeenCalled();
    expect(f.ports.finish).not.toHaveBeenCalled();
    expect(f.ports.pending).toHaveBeenLastCalledWith(true);
    f.reply({ id: 2, w: 64, h: 32, mask: new Uint8Array(64 * 32) });
    expect(f.result).toHaveBeenCalledOnce();
  });

  it('ignores a late message error from a cancelled worker after retry', () => {
    const f = smartSessionFixture();
    f.start();
    const oldError = f.workers[0].onmessageerror!;
    f.session.cancel();
    f.start();
    oldError();
    expect(f.workers[1].terminate).not.toHaveBeenCalled();
    expect(f.ports.pending).toHaveBeenLastCalledWith(true);
    expect(f.timers.size).toBe(1);
  });

  it('ignores malformed stale replies and rejects malformed replacement replies', () => {
    const f = smartSessionFixture();
    f.start();
    const oldWorker = f.workers[0];
    const oldReply = oldWorker.onmessage!;
    f.start();
    oldReply({ data: { id: 1, error: false } } as MessageEvent<unknown>);
    expect(oldWorker.terminate).toHaveBeenCalledOnce();
    expect(f.workers[1].terminate).not.toHaveBeenCalled();
    expect(f.timers.size).toBe(1);
    f.reply({ id: 2, error: false });
    expect(f.workers[1].terminate).toHaveBeenCalledOnce();
    expect(f.timers.size).toBe(0);
    expect(f.ports.pending).toHaveBeenLastCalledWith(false);
    expect(f.ports.say).toHaveBeenLastCalledWith(expect.stringContaining('Could not read the recognition result.'));
    expect(f.result).not.toHaveBeenCalled();
  });
});
