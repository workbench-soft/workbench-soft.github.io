import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HEARTBEAT_VERSION } from '../shared/machine-heartbeat.ts';
import { HEARTBEAT_INTERVAL, HEARTBEAT_TIMEOUT, SocketLiveness, SYNC_TIMEOUT } from './socket-liveness.ts';

function fixture() {
  let visible = true;
  const send = vi.fn<() => void>();
  const close = vi.fn<() => void>();
  const watch = new SocketLiveness(send, close, () => visible);
  return {
    watch,
    send,
    close,
    setVisible: (value: boolean) => {
      visible = value;
      watch.resume();
    },
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('Kinetic socket liveness', () => {
  it('closes a silent connection that never receives its initial snapshot', () => {
    const { watch, close } = fixture();
    watch.welcome(HEARTBEAT_VERSION);
    vi.advanceTimersByTime(SYNC_TIMEOUT - 1);
    expect(close).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(close).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps legacy servers connected without requiring heartbeat support', () => {
    const { watch, send, close } = fixture();
    watch.welcome(undefined);
    watch.synchronized();
    vi.advanceTimersByTime(120000);
    expect(send).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
  });

  it('sends one probe, accepts a matching pong, then times out a lost reply', () => {
    const { watch, send, close } = fixture();
    watch.welcome(HEARTBEAT_VERSION);
    watch.synchronized();
    vi.advanceTimersByTime(HEARTBEAT_INTERVAL);
    expect(send).toHaveBeenCalledOnce();
    watch.pong(HEARTBEAT_VERSION);
    vi.advanceTimersByTime(HEARTBEAT_INTERVAL);
    expect(send).toHaveBeenCalledTimes(2);
    watch.pong(2);
    vi.advanceTimersByTime(HEARTBEAT_TIMEOUT);
    expect(close).toHaveBeenCalledOnce();
  });

  it('suspends background checks and probes freshly when visible', () => {
    const { watch, send, close, setVisible } = fixture();
    watch.welcome(HEARTBEAT_VERSION);
    watch.synchronized();
    vi.advanceTimersByTime(HEARTBEAT_INTERVAL);
    setVisible(false);
    vi.advanceTimersByTime(120000);
    expect(close).not.toHaveBeenCalled();
    expect(send).toHaveBeenCalledOnce();
    setVisible(true);
    expect(send).toHaveBeenCalledTimes(2);
    watch.pong(HEARTBEAT_VERSION);
    vi.advanceTimersByTime(HEARTBEAT_TIMEOUT);
    expect(close).not.toHaveBeenCalled();
  });

  it('stops after close and does not re-arm on resume or late messages', () => {
    const { watch, send, close } = fixture();
    watch.welcome(HEARTBEAT_VERSION);
    watch.synchronized();
    watch.stop();
    watch.resume();
    watch.pong(HEARTBEAT_VERSION);
    vi.advanceTimersByTime(120000);
    expect(send).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
