import { afterEach, describe, expect, it, vi } from 'vitest';
import { waitForBrowser } from '../../scripts/paint-browser-wait.mjs';

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('browser async condition polling', () => {
  it('keeps waiting for resolved false results and returns only after the predicate becomes true', async () => {
    vi.useFakeTimers();
    let reads = 0;
    const predicate = async () => ++reads === 3;
    const page = { evaluate: vi.fn(async (condition: typeof predicate) => condition()) };
    const completed = vi.fn();
    const pending = waitForBrowser(page, predicate, undefined, { timeout: 50, polling: 10 });
    void pending.then(completed);
    await vi.advanceTimersByTimeAsync(0);
    expect(reads).toBe(1);
    expect(completed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(10);
    expect(reads).toBe(2);
    expect(completed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(10);
    await expect(pending).resolves.toBe(true);
    expect(reads).toBe(3);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('times out an async predicate that keeps resolving false without retrying the browser action', async () => {
    vi.useFakeTimers();
    const page = { evaluate: vi.fn(async () => false) };
    const pending = waitForBrowser(page, async () => false, undefined, {
      timeout: 50,
      polling: 10,
      label: 'Confirmed epoch',
    });
    const failure = expect(pending).rejects.toThrow('Confirmed epoch timed out after 50 ms');
    await vi.advanceTimersByTimeAsync(50);
    await failure;
    expect(page.evaluate.mock.calls.length).toBeGreaterThan(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('applies the same deadline to a browser read that never resolves', async () => {
    vi.useFakeTimers();
    const page = { evaluate: vi.fn(() => new Promise(() => {})) };
    const pending = waitForBrowser(page, () => true, undefined, { timeout: 50 });
    const failure = expect(pending).rejects.toThrow('timed out after 50 ms');
    await vi.advanceTimersByTimeAsync(50);
    await failure;
    expect(page.evaluate).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });
});
