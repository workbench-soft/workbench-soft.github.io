import { afterEach, describe, expect, it, vi } from 'vitest';
import { freeMode, type ModeState } from '../shared/machine-mode-types.ts';
import { receiveMode } from './mode-client.ts';
import type { EditorState } from './state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<typeof import('./feedback-ui.ts').updateFeedback>() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('mode reconciliation on peer changes', () => {
  it.each([
    ['free', 'playing', false],
    ['roles', 'playing', true],
    ['turns', 'playing', true],
    ['competition', 'playing', true],
    ['roles', 'lobby', true],
    ['competition', 'finished', true],
  ] as const)(
    'wakes %s in %s once for a burst of arrivals, only when reconciliation is relevant',
    (mode, phase, wakes) => {
      vi.useFakeTimers();
      vi.stubGlobal('WebSocket', { OPEN: 1 });
      const send = vi.fn<(message: string) => void>();
      const socket = { readyState: 1, send } as unknown as WebSocket;
      const editor = { socket } as EditorState;
      const state: ModeState = { ...freeMode(-1), mode, phase };
      receiveMode(editor, { t: 'mode', state, now: Date.now() }, socket);
      for (let joined = 0; joined < 12; joined++) receiveMode(editor, { t: 'peers' }, socket);
      vi.advanceTimersByTime(250);
      expect(send.mock.calls).toEqual(wakes ? [[JSON.stringify({ t: 'mode-wake' })]] : []);
    },
  );
});
