import { afterEach, describe, expect, it, vi } from 'vitest';
import { freeMode, type ModeState } from '../shared/machine-mode-types.ts';
import { receiveMode } from './mode-client.ts';
import type { EditorState } from './state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<typeof import('./feedback-ui.ts').updateFeedback>() }));

afterEach(() => vi.unstubAllGlobals());

describe('mode reconciliation on peer changes', () => {
  it.each([
    ['free', 'playing', false],
    ['roles', 'playing', true],
    ['turns', 'playing', true],
    ['competition', 'playing', true],
    ['roles', 'lobby', false],
    ['competition', 'finished', false],
  ] as const)('wakes %s in %s only when reconciliation is relevant', (mode, phase, wakes) => {
    vi.stubGlobal('WebSocket', { OPEN: 1 });
    const send = vi.fn<(message: string) => void>();
    const socket = { readyState: 1, send } as unknown as WebSocket;
    const editor = { socket } as EditorState;
    const state: ModeState = { ...freeMode(-1), mode, phase };
    receiveMode(editor, { t: 'mode', state, now: Date.now() }, socket);
    receiveMode(editor, { t: 'peers' }, socket);
    expect(send.mock.calls).toEqual(wakes ? [[JSON.stringify({ t: 'mode-wake' })]] : []);
  });
});
