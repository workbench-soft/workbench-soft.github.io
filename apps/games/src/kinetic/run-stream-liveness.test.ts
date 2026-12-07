import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RUN_STREAM_TIMEOUT, RunStreamLiveness } from './run-stream-liveness.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function fixture() {
  let visible = true;
  const close = vi.fn<() => void>();
  const watch = new RunStreamLiveness(close, () => visible);
  return {
    close,
    watch,
    setVisible: (value: boolean) => {
      visible = value;
      watch.resume();
    },
  };
}

describe('Independent running simulation liveness', () => {
  it('expires a frozen frame stream even if other messages keep arriving', () => {
    const { watch, close } = fixture();
    watch.observe('run:1:0');
    vi.advanceTimersByTime(RUN_STREAM_TIMEOUT - 1);
    watch.observe('run:1:0');
    expect(close).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(close).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('extends the deadline without allocating a timer for every accepted frame', () => {
    const { watch, close } = fixture();
    watch.observe('run:1:0');
    for (let i = 1; i < 60; i++) {
      vi.advanceTimersByTime(100);
      watch.observe('run:1:' + i);
      expect(vi.getTimerCount()).toBe(1);
    }
    vi.advanceTimersByTime(RUN_STREAM_TIMEOUT - 1);
    expect(close).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(close).toHaveBeenCalledOnce();
  });

  it('suspends while hidden and allows a fresh visible recovery window', () => {
    const { watch, close, setVisible } = fixture();
    watch.observe('run:1:0');
    setVisible(false);
    vi.advanceTimersByTime(120000);
    expect(close).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    setVisible(true);
    vi.advanceTimersByTime(RUN_STREAM_TIMEOUT);
    expect(close).toHaveBeenCalledOnce();
  });

  it('does not require physics frames during normal idle hibernation or after close', () => {
    const { watch, close } = fixture();
    watch.observe('run:1:0');
    watch.observe();
    vi.advanceTimersByTime(120000);
    watch.resume();
    expect(close).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
