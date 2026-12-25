import { describe, expect, it } from 'vitest';
import { freeMode, type ModeState } from '../shared/machine-mode-types.ts';
import { modeAnnouncement } from './mode-announce.ts';
import type { ModeView } from './mode-client.ts';
import { modeCopy } from './mode-copy.ts';
import { secondsLeft } from './mode-view-model.ts';

const text = modeCopy('en');
const turn = (active: string) => ({
  turnId: 1,
  order: ['a', 'b'],
  active,
  startedAt: 0,
  deadline: 10_000,
  baseHash: '',
});
const view = (state: Partial<ModeState>, skew = 0): ModeView => ({
  state: { ...freeMode(-1), ...state },
  you: 'b',
  skew,
});
const free = view({});
const lobby = view({ mode: 'turns', phase: 'lobby' });
const theirs = view({ mode: 'turns', phase: 'playing', turn: turn('a') });
const mine = view({ mode: 'turns', phase: 'playing', turn: turn('b') });

describe('mode announcement', () => {
  it.each([
    ['a free room says nothing', undefined, free, undefined],
    ['a page opened during a round', undefined, theirs, 'Taking turns · Round running'],
    ['a new mode', free, lobby, 'Taking turns · Waiting to start'],
    ['a round that starts with your turn', lobby, mine, 'Taking turns · Round running · Your turn'],
    ['your next turn', theirs, mine, 'Your turn'],
    ['an update inside your turn', mine, mine, undefined],
    ['the turn of another player', mine, theirs, undefined],
    ['the end', mine, view({ mode: 'turns', phase: 'finished' }), 'Taking turns · Round finished'],
    ['back to free building', lobby, free, 'Free cooperation'],
  ])('%s', (_name, before, after, expected) => {
    expect(modeAnnouncement(before, after, text)).toBe(expected);
  });
});

describe('time left', () => {
  it('follows the server clock and stops at zero', () => {
    expect(secondsLeft(mine, 4000)).toBe(6);
    expect(secondsLeft({ ...mine, skew: 1000 }, 4000)).toBe(7);
    expect(secondsLeft(mine, 20_000)).toBe(0);
  });

  it('is absent without a limit and after the round', () => {
    expect(secondsLeft(free, 4000)).toBeUndefined();
    expect(secondsLeft({ ...mine, state: { ...mine.state, phase: 'finished' } }, 4000)).toBeUndefined();
  });
});
