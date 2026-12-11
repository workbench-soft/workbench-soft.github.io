// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ModePanel } from './ModePanel.tsx';
import { freeMode, type ModeState } from '../../shared/machine-mode-types.ts';
import type { ModeCommand } from '../../shared/machine-mode-command.ts';
import { modeCopy } from '../../kinetic/mode-copy.ts';
import { KINETIC_LANGS } from '../../kinetic/i18n/lang.ts';

afterEach(() => render(null, document.body));

const players = ['h', 'b', 'c'].map((id, i) => ({ participantId: id, ready: true, joined: i }));
const base = (patch: Partial<ModeState>): ModeState => ({ ...freeMode(-1), host: 'h', players, ...patch });
const text = modeCopy('en');
const view = (state: ModeState, you = 'b') => ({ state, you, skew: 0 });
const buttons = () => [...document.querySelectorAll('button')].map((b) => b.textContent);
const show = (state: ModeState, you?: string, onCommand = vi.fn<(cmd: ModeCommand) => void>()) => {
  render(
    <ModePanel
      view={view(state, you)}
      text={text}
      canPlay
      connected={new Set(['h', 'b', 'c'])}
      onCommand={onCommand}
    />,
    document.body,
  );
  return onCommand;
};

describe('room mode panel', () => {
  it('lets the host pick a mode and start from an accessible lobby', async () => {
    const onCommand = show(base({ mode: 'turns', phase: 'lobby' }), 'h');
    expect(buttons()).toContain(text.start);
    expect(document.body.textContent).toContain('Player 1 · you · host: Ready');
    document.querySelector<HTMLButtonElement>('fieldset button')!.click();
    expect(onCommand.mock.calls[0][0]).toMatchObject({ t: 'mode-select', mode: 'turns' });
    await expect(document.body).toBeAccessible();
  });

  it('offers the mode choice from the default free cooperation, which is always playing', () => {
    const onCommand = show({ ...freeMode(-1), players: [] }, 'b');
    document.querySelector<HTMLButtonElement>('fieldset button')!.click();
    expect(onCommand.mock.calls[0][0]).toMatchObject({ t: 'mode-select', mode: 'free' });
  });

  it('keeps the ready toggle name fixed and reports its state through aria-pressed', () => {
    const lobby = (ready: boolean) => base({ mode: 'turns', phase: 'lobby', players: [{ ...players[1], ready }] });
    for (const ready of [false, true]) {
      show(lobby(ready));
      const toggle = document.querySelector('[aria-pressed]');
      expect([toggle?.textContent, toggle?.getAttribute('aria-pressed')]).toEqual([text.ready, String(ready)]);
    }
  });

  it('marks the active turn in words and aria-current, with pass only for the active player', async () => {
    const turn = { turnId: 4, order: ['h', 'b', 'c'], active: 'b', startedAt: 0, deadline: Date.now() + 30_000 };
    const onCommand = show(base({ mode: 'turns', phase: 'playing', turn } as Partial<ModeState>));
    expect(document.querySelector('[aria-current="step"]')?.textContent).toContain('Player 2');
    expect(document.body.textContent).toContain(text.yourTurn);
    expect(document.body.textContent).toContain('Next: Player 3');
    [...document.querySelectorAll('button')].find((b) => b.textContent === text.pass)!.click();
    expect(onCommand).toHaveBeenCalledWith({ t: 'turn-pass', turnId: 4 });
    await expect(document.body).toBeAccessible();
  });

  it('shows roles, competition actions and the server-ranked results', async () => {
    const roles = { assignments: { h: ['mechanic'], b: ['electrician'], c: ['operator'] }, requests: [] };
    show(base({ mode: 'roles', phase: 'playing', roles } as Partial<ModeState>));
    expect(document.body.textContent).toContain('Your roles: Electrician');
    const competitor = { participantId: 'b', status: 'building', worldRev: 3, attempts: 2 };
    const competition = { startRev: 1, startHash: 'x', competitors: [competitor], pending: [] };
    show(base({ mode: 'competition', phase: 'playing', competition } as Partial<ModeState>));
    expect(buttons()).toEqual(expect.arrayContaining([text.attempt, text.finish, text.forfeit, text.share]));
    const results = [{ participantId: 'b', place: 1, won: true, parts: 2, ticks: 30, attempts: 2 }];
    show(base({ mode: 'competition', phase: 'finished', results } as Partial<ModeState>), 'h');
    expect(document.querySelector('ol')?.textContent).toBe('Place 1 · Player 2 · 2 parts, 30 ticks · Attempts: 2');
    expect(buttons()).toEqual(expect.arrayContaining([text.rematch, text.newRound]));
    await expect(document.body).toBeAccessible();
  });

  it('ships every mode string and notice in all languages', () => {
    for (const lang of KINETIC_LANGS) expect(Object.values(modeCopy(lang)).every((v) => v.length > 0)).toBe(true);
  });
});
