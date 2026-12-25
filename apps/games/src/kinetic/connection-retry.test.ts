import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bindReconnectLifecycle, cancelReconnect, denyMembership, reconnect } from './connection-retry.ts';
import { updateFeedback } from './feedback-ui.ts';
import type { EditorState } from './state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<typeof updateFeedback>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<(state: EditorState) => void>() }));
vi.mock('./outbox-ui.ts', () => ({ disconnectOutbox: vi.fn<(state: EditorState) => void>() }));

const connect = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
let state: EditorState;
let dispose: () => void;
let online: boolean;
// Only events matter here, so the page is two event targets instead of a DOM.
const page = new EventTarget();
const view = new EventTarget();
vi.stubGlobal('document', {
  addEventListener: page.addEventListener.bind(page),
  removeEventListener: page.removeEventListener.bind(page),
  visibilityState: 'visible',
});
vi.stubGlobal('window', {
  addEventListener: view.addEventListener.bind(view),
  removeEventListener: view.removeEventListener.bind(view),
});
vi.stubGlobal('navigator', {
  language: 'en',
  get onLine() {
    return online;
  },
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  online = true;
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
    view.dispatchEvent(new Event('offline'));
    expect(updateFeedback).toHaveBeenCalledWith('status', 'Offline — waiting for network');
    vi.advanceTimersByTime(30000);
    expect(connect).not.toHaveBeenCalled();
    online = true;
    view.dispatchEvent(new Event('online'));
    expect(connect).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('wakes on visibility but never opens another active or connecting socket', () => {
    reconnect(state, connect);
    page.dispatchEvent(new Event('visibilitychange'));
    expect(connect).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
    state.connecting = true;
    view.dispatchEvent(new Event('online'));
    state.connecting = false;
    state.socket = {} as WebSocket;
    page.dispatchEvent(new Event('visibilitychange'));
    expect(connect).toHaveBeenCalledOnce();
  });

  it('cancels pending work and never wakes a denied identity', () => {
    reconnect(state, connect);
    denyMembership(state, 'Revoked');
    vi.advanceTimersByTime(10000);
    view.dispatchEvent(new Event('online'));
    page.dispatchEvent(new Event('visibilitychange'));
    expect(connect).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
