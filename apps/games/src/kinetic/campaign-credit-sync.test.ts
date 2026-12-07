import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CreditSync, type CreditSyncStatus } from './campaign-credit-sync.ts';

function fixture() {
  let available = true;
  const refresh = vi.fn<() => Promise<boolean>>().mockResolvedValue(false);
  const status = vi.fn<(value: CreditSyncStatus) => void>();
  const sync = new CreditSync(refresh, () => available, status);
  return { sync, refresh, status, unavailable: () => (available = false), available: () => (available = true) };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('Room credit delivery recovery', () => {
  it('retries a failed fetch or device import and stops on success', async () => {
    const { sync, refresh, status } = fixture();
    refresh.mockRejectedValueOnce(Error('Profile unavailable'));
    refresh.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    sync.request();
    await vi.advanceTimersByTimeAsync(1000);
    expect(refresh).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(2000);
    expect(refresh).toHaveBeenCalledTimes(3);
    expect(status).toHaveBeenLastCalledWith(undefined);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('bounds automatic retries and supports a fresh manual attempt', async () => {
    const { sync, refresh, status } = fixture();
    sync.request();
    await vi.advanceTimersByTimeAsync(60000);
    expect(refresh).toHaveBeenCalledTimes(5);
    expect(status).toHaveBeenLastCalledWith('unavailable');
    expect(vi.getTimerCount()).toBe(0);
    refresh.mockResolvedValue(true);
    sync.request();
    await vi.advanceTimersByTimeAsync(0);
    expect(refresh).toHaveBeenCalledTimes(6);
    expect(status).toHaveBeenLastCalledWith(undefined);
  });

  it('coalesces a burst during an in-flight request and fetches again after it', async () => {
    const { sync, refresh, status } = fixture();
    let release!: (value: boolean) => void;
    refresh.mockImplementationOnce(
      () =>
        new Promise<boolean>((resolve) => {
          release = resolve;
        }),
    );
    refresh.mockResolvedValue(true);
    sync.request();
    sync.request();
    sync.request();
    expect(refresh).toHaveBeenCalledOnce();
    release(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(status).toHaveBeenLastCalledWith(undefined);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not make requests after offline or membership loss and recovers on a new snapshot', async () => {
    const { sync, refresh, status, unavailable, available } = fixture();
    sync.request();
    await vi.advanceTimersByTimeAsync(0);
    unavailable();
    await vi.advanceTimersByTimeAsync(1000);
    expect(refresh).toHaveBeenCalledOnce();
    expect(status).toHaveBeenLastCalledWith('unavailable');
    available();
    refresh.mockResolvedValue(true);
    sync.request();
    await vi.advanceTimersByTimeAsync(0);
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(status).toHaveBeenLastCalledWith(undefined);
  });

  it('cancels the previous retry when a newer snapshot or manual refresh arrives', async () => {
    const { sync, refresh } = fixture();
    sync.request();
    await vi.advanceTimersByTimeAsync(0);
    refresh.mockResolvedValue(true);
    sync.request();
    await vi.advanceTimersByTimeAsync(60000);
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });
});
