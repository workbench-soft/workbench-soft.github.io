import { describe, expect, it, vi } from 'vitest';
import { SyncThrottle } from './profile-progress-sync.ts';

describe('Sync throttle', () => {
  it('runs at most once per interval and queues a request made during a run', async () => {
    vi.useFakeTimers();
    let clock = 0;
    let release!: () => void;
    const run = vi.fn<() => Promise<void>>(() => new Promise<void>((resolve) => (release = resolve)));
    const throttle = new SyncThrottle(run, 30_000, () => clock);
    throttle.request();
    throttle.request();
    expect(run).toHaveBeenCalledTimes(1);
    release();
    await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(1));
    clock = 1000;
    throttle.request();
    expect(run).toHaveBeenCalledTimes(1);
    clock = 31_000;
    await vi.advanceTimersByTimeAsync(30_000);
    expect(run).toHaveBeenCalledTimes(2);
    release();
    throttle.request(true);
    await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(3));
    throttle.dispose();
    vi.useRealTimers();
  });

  it('starts no sync after dispose, even one queued during a run', async () => {
    let release!: () => void;
    const run = vi.fn<() => Promise<void>>(() => new Promise<void>((resolve) => (release = resolve)));
    const throttle = new SyncThrottle(run, 0);
    throttle.request();
    throttle.request(true);
    throttle.dispose();
    release();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(run).toHaveBeenCalledTimes(1);
    throttle.request(true);
    expect(run).toHaveBeenCalledTimes(1);
  });
});
