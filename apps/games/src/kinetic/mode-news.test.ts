import { describe, expect, it, vi } from 'vitest';
import { freeMode, type ModeState } from '../shared/machine-mode-types.ts';
import { modeRunBlock, receiveMode } from './mode-client.ts';
import { modeCopy } from './mode-copy.ts';
import { modeNews } from './mode-view-model.ts';
import type { EditorState } from './state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<typeof import('./feedback-ui.ts').updateFeedback>() }));

const text = modeCopy('en');
const players = ['a', 'b'].map((participantId) => ({ participantId, ready: true, joined: 0 }));
const base: ModeState = { ...freeMode(-1), host: 'a', players };
const turn = { turnId: 1, order: ['a', 'b'], active: 'a', startedAt: 0, baseHash: '' };
const turns: ModeState = { ...base, mode: 'turns', turn };
const competitor = { participantId: 'b', status: 'building' as const, worldRev: 1, attempts: 0 };
const race = { startRev: 0, startHash: '', pending: [], competitors: [competitor] };
const competition: ModeState = { ...base, mode: 'competition', competition: race };
const news = (before: ModeState, state: ModeState) => modeNews(before, { state, you: 'b', skew: 0 }, text);

describe('game mode news', () => {
  it('tells a player that their turn came, once', () => {
    const mine = { ...turns, turn: { ...turn, turnId: 2, active: 'b' } };
    expect(news(turns, mine)).toBe('Your turn');
    expect(news(mine, mine)).toBeUndefined();
    expect(news(turns, { ...turns, phase: 'finished', turn: undefined })).toBe('Taking turns: Round finished');
  });

  it('tells a competitor the result of a new attempt', () => {
    const last = { runId: 'r', rev: 1, won: true, parts: 1, ticks: 72 };
    const after = { ...competition, competition: { ...race, competitors: [{ ...competitor, last }] } };
    expect(news(competition, after)).toBe('solved, parts: 1, ticks: 72');
    expect(news(after, after)).toBeUndefined();
  });
});

describe('run controls in a game mode', () => {
  it.each([
    [base, undefined],
    [turns, undefined],
    [competition, text.runLocked],
    [{ ...turns, phase: 'finished' as const }, text.phase],
  ])('%# gives the reason a run is off', (state, reason) => {
    const s = {} as EditorState;
    receiveMode(s, { t: 'mode', state, you: 'b', now: 0 }, {} as WebSocket);
    expect(modeRunBlock(s)).toBe(reason);
  });
});
