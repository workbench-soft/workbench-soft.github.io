import { afterEach, describe, expect, it, vi } from 'vitest';
import { syncInspection } from './inspection-subscription.ts';
import { inspectionState } from './inspection-state.ts';
import { setReplayOpen } from './replay-presence.ts';
import type { EditorState } from './state.ts';

vi.mock('./inspection-local.ts', () => ({
  hasLocalInspection: () => false,
  refreshLocalInspection: vi.fn<() => void>(),
}));
afterEach(() => vi.unstubAllGlobals());
describe('Opt-in private inspection subscription', () => {
  it('sends one read-only subscription for viewers, without polling or mutation outbox use', () => {
    vi.stubGlobal('document', { visibilityState: 'visible' });
    vi.stubGlobal('WebSocket', { OPEN: 1 });
    const sent: object[] = [],
      socket = { readyState: 1, send: (raw: string) => sent.push(JSON.parse(raw)) };
    const s = {
      socket,
      connected: true,
      selected: 'ball',
      member: { role: 'viewer' },
      send: vi.fn<() => void>(),
    } as unknown as EditorState;
    const state = inspectionState(s);
    state.supported = true;
    syncInspection(s);
    expect(sent).toEqual([]);
    state.enabled = true;
    for (let i = 0; i < 100; i++) syncInspection(s);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ t: 'inspect-subscribe', v: 1, partId: 'ball' });
    const previous = state.requestId;
    s.selected = 'timer';
    syncInspection(s);
    expect(sent).toHaveLength(3);
    expect(sent[1]).toMatchObject({ partId: null, requestId: previous });
    expect(state.requestId).not.toBe(previous);
    expect(s.send).not.toHaveBeenCalled();
    setReplayOpen(s, true);
    syncInspection(s);
    expect(sent.at(-1)).toMatchObject({ partId: null });
    expect(state.frame).toBeUndefined();
    setReplayOpen(s, false);
    syncInspection(s);
    expect(sent.at(-1)).toMatchObject({ partId: 'timer' });
    vi.stubGlobal('document', { visibilityState: 'hidden' });
    syncInspection(s);
    expect(sent.at(-1)).toMatchObject({ partId: null });
  });
  it('clears stale observations and retries on a replacement socket', () => {
    vi.stubGlobal('document', { visibilityState: 'visible' });
    vi.stubGlobal('WebSocket', { OPEN: 1 });
    const a = { readyState: 1, send: vi.fn<() => void>() },
      b = { readyState: 1, send: vi.fn<() => void>() };
    const s = { connected: true, selected: 'ball', socket: a } as unknown as EditorState;
    Object.assign(inspectionState(s), { enabled: true, supported: true });
    syncInspection(s);
    a.readyState = 3;
    s.socket = b as unknown as WebSocket;
    syncInspection(s);
    expect(a.send).toHaveBeenCalledTimes(1);
    expect(b.send).toHaveBeenCalledTimes(1);
    expect(inspectionState(s).socket).toBe(b);
    s.connected = false;
    syncInspection(s);
    expect(inspectionState(s).requestId).toBeUndefined();
  });
});
