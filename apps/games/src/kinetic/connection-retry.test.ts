// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bindReconnectLifecycle, cancelReconnect, denyMembership, reconnect } from './connection-retry.ts';
import { retryDelay } from './reconnect-timer.ts';
import { updateFeedback } from './feedback-ui.ts';
import type { EditorState } from './state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<typeof updateFeedback>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<(state: EditorState) => void>() }));
vi.mock('./outbox-ui.ts', () => ({ disconnectOutbox: vi.fn<(state: EditorState) => void>() }));

const connect = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
let state: EditorState;
let dispose: () => void;
let online: boolean;

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  online = true;
  vi.spyOn(navigator, 'onLine', 'get').mockImplementation(() => online);
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  state = {
    retry: 0,
    sound: { sync: vi.fn<(running: boolean, connected: boolean) => void>() },
  } as unknown as EditorState;
  dispose = bindReconnectLifecycle(state, connect);
});

afterEach(() => {
  dispose();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe('Kinetic reconnect lifecycle', () => {
  it('uses jitter within the exponential ceiling, including the capped interval', () => {
    expect(retryDelay(0, 0)).toBe(525);
    expect(retryDelay(1, 1)).toBe(1400);
    expect(retryDelay(99, 0)).toBe(7500);
    expect(retryDelay(99, 1)).toBe(10000);
  });

  it('coalesces repeated failures and cancels a stale retry', () => {
    reconnect(state, connect);
    reconnect(state, connect);
    expect(state.retry).toBe(1);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(700);
    expect(connect).toHaveBeenCalledOnce();
    reconnect(state, connect);
    cancelReconnect(state);
    vi.advanceTimersByTime(10000);
    expect(connect).toHaveBeenCalledOnce();
  });

  it('cancels retries offline and resumes immediately on network recovery', () => {
    reconnect(state, connect);
    online = false;
    window.dispatchEvent(new Event('offline'));
    expect(updateFeedback).toHaveBeenCalledWith('status', 'Offline — waiting for network');
    vi.advanceTimersByTime(30000);
    expect(connect).not.toHaveBeenCalled();
    online = true;
    window.dispatchEvent(new Event('online'));
    expect(connect).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('wakes on visibility but never opens another active or connecting socket', () => {
    reconnect(state, connect);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(connect).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
    state.connecting = true;
    window.dispatchEvent(new Event('online'));
    state.connecting = false;
    state.socket = {} as WebSocket;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(connect).toHaveBeenCalledOnce();
  });

  it('cancels pending work and never wakes a denied identity', () => {
    reconnect(state, connect);
    denyMembership(state, 'Revoked');
    vi.advanceTimersByTime(10000);
    window.dispatchEvent(new Event('online'));
    document.dispatchEvent(new Event('visibilitychange'));
    expect(connect).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
