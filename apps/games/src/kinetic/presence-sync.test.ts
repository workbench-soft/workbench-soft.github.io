import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { PRESENCE_REFRESH, type PresenceBroadcast } from '../shared/machine-presence.ts';
import { PRESENCE_SEND_INTERVAL, syncPresence } from './presence-sync.ts';
import { receivePresenceEvent } from './presence-events.ts';
import { activeRemotePresence } from './presence-model.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

function editor() {
  const send = vi.fn<(text: string) => void>();
  const s = {
    selected: '',
    selectedIds: new Set<string>(),
    drag: null as EditorState['drag'],
    connected: true,
    own: 'me',
    socket: { readyState: 1, send },
    invalidate: vi.fn<() => void>(),
  } as unknown as EditorState;
  const sent = () => send.mock.calls.map(([text]) => JSON.parse(text) as Record<string, unknown>);
  return { s, send, sent };
}
const other = (selected: string[], dragging?: string) =>
  ({
    t: 'presence',
    id: 'p2',
    label: 2,
    code: 'QX',
    colorIndex: 1,
    selected,
    dragging,
    expiresAt: 0,
    ttl: 8000,
  }) as PresenceBroadcast;

describe('local presence sync', () => {
  it('sends a changed claim at most every 250 ms and refreshes a held claim every 4 s', () => {
    const { s, sent } = editor();
    syncPresence(s, 1000);
    expect(sent()).toEqual([]);
    s.selected = 'ball';
    syncPresence(s, 1000);
    s.drag = { id: 'ball' } as EditorState['drag'];
    syncPresence(s, 1100);
    expect(sent()).toEqual([{ t: 'presence', v: 1, selected: ['ball'] }]);
    syncPresence(s, 1000 + PRESENCE_SEND_INTERVAL);
    syncPresence(s, 2000);
    syncPresence(s, 1250 + PRESENCE_REFRESH);
    expect(sent().map((item) => item.dragging)).toEqual([undefined, 'ball', 'ball']);
  });

  it('sends nothing in a local project or while offline', () => {
    const { s, send } = editor();
    s.selected = 'ball';
    s.connected = false;
    syncPresence(s, 1000);
    Object.assign(s, { connected: true, localSend: () => true });
    syncPresence(s, 2000);
    expect(send).not.toHaveBeenCalled();
  });

  it('shows a soft notice when the local player picks a part another player holds', () => {
    const { s, sent } = editor();
    receivePresenceEvent(s, other(['gear'], 'gear'));
    s.selected = 'gear';
    syncPresence(s, Date.now());
    expect(updateFeedback).toHaveBeenCalledWith('notice', expect.stringContaining('Player 2'));
    expect(sent()).toEqual([{ t: 'presence', v: 1, selected: ['gear'] }]);
  });

  it('clears remote claims on a new welcome and keeps the cursor path for leave', () => {
    const { s } = editor();
    receivePresenceEvent(s, other(['gear']));
    expect(activeRemotePresence(s)).toHaveLength(1);
    expect(receivePresenceEvent(s, { t: 'leave', id: 'p2' })).toBe(false);
    expect(activeRemotePresence(s)).toHaveLength(0);
    receivePresenceEvent(s, other(['gear']));
    expect(receivePresenceEvent(s, { t: 'welcome', id: 'me' })).toBe(true);
    expect(activeRemotePresence(s)).toHaveLength(0);
  });
});
