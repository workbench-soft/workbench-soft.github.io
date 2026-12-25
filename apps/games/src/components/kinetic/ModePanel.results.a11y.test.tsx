// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ModePanel } from './ModePanel.tsx';
import { freeMode, type ModeState } from '../../shared/machine-mode-types.ts';
import { modeCopy } from '../../kinetic/mode-copy.ts';

const players = ['h', 'b', 'c'].map((id, i) => ({ participantId: id, ready: true, joined: i }));
const text = modeCopy('en');
const room = { ...freeMode(-1), host: 'h', players };
const roles = { assignments: { h: ['mechanic'], b: ['electrician'], c: ['operator'] }, requests: [] };
const competitor = { participantId: 'b', status: 'building', worldRev: 3, attempts: 2 };
const competition = { startRev: 1, startHash: 'x', competitors: [competitor], pending: [] };
const results = [{ participantId: 'b', place: 1, won: true, parts: 2, ticks: 30, attempts: 2 }];
const roleState = { ...room, mode: 'roles', phase: 'playing', roles } as ModeState;
const raceState = { ...room, mode: 'competition', phase: 'playing', competition } as ModeState;
const finished = { ...room, mode: 'competition', phase: 'finished', results } as ModeState;
const connected = new Set(['h', 'b', 'c']);
const buttons = () => Array.from(document.querySelectorAll('button')).map((b) => b.textContent);

afterEach(() => render(null, document.body));

describe('Room roles', () => {
  beforeEach(() => {
    const view = { state: roleState, you: 'b', skew: 0 };
    render(<ModePanel view={view} text={text} canPlay connected={connected} onCommand={() => {}} />, document.body);
  });

  it('shows roles', () => {
    expect(document.body.textContent).toContain('Your roles: Electrician');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Room competition', () => {
  beforeEach(() => {
    const view = { state: raceState, you: 'b', skew: 0 };
    render(<ModePanel view={view} text={text} canPlay connected={connected} onCommand={() => {}} />, document.body);
  });

  it('shows competition actions', () => {
    expect(buttons()).toEqual(expect.arrayContaining([text.attempt, text.finish, text.forfeit, text.share]));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Room competition results', () => {
  beforeEach(() => {
    const view = { state: finished, you: 'h', skew: 0 };
    render(<ModePanel view={view} text={text} canPlay connected={connected} onCommand={() => {}} />, document.body);
  });

  it('shows the server-ranked results', () => {
    expect(document.querySelector('ol')?.textContent).toBe(
      'Place 1 · Player 2 · solved, parts: 2, ticks: 30 · Attempts: 2',
    );
    expect(buttons()).toEqual(expect.arrayContaining([text.rematch, text.newRound]));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
