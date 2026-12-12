// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModePanel } from './ModePanel.tsx';
import { freeMode, type ModeState } from '../../shared/machine-mode-types.ts';
import type { ModeCommand } from '../../shared/machine-mode-command.ts';
import { modeCopy } from '../../kinetic/mode-copy.ts';

const players = ['h', 'b', 'c'].map((id, i) => ({ participantId: id, ready: true, joined: i }));
const text = modeCopy('en');
const onCommand = vi.fn<(cmd: ModeCommand) => void>();
const turn = { turnId: 4, order: ['h', 'b', 'c'], active: 'b', startedAt: 0, deadline: Date.now() + 30_000 };
const lobby: ModeState = { ...freeMode(-1), host: 'h', players, mode: 'turns', phase: 'lobby' };
const playing = { ...freeMode(-1), host: 'h', players, mode: 'turns', phase: 'playing', turn } as ModeState;
const connected = new Set(['h', 'b', 'c']);
const buttons = () => Array.from(document.querySelectorAll('button')).map((b) => b.textContent);

afterEach(() => render(null, document.body));

describe('Room mode lobby', () => {
  beforeEach(() => {
    onCommand.mockClear();
    const view = { state: lobby, you: 'h', skew: 0 };
    render(<ModePanel view={view} text={text} canPlay connected={connected} onCommand={onCommand} />, document.body);
  });

  it('lets the host start from an accessible lobby', () => {
    expect(buttons()).toContain(text.start);
    expect(document.body.textContent).toContain('Player 1 · you · host: Ready');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Room mode pick', () => {
  beforeEach(() => {
    onCommand.mockClear();
    const view = { state: lobby, you: 'h', skew: 0 };
    render(<ModePanel view={view} text={text} canPlay connected={connected} onCommand={onCommand} />, document.body);
    document.querySelector<HTMLButtonElement>('fieldset button')!.click();
  });

  it('lets the host pick a mode', () => {
    expect(onCommand.mock.calls[0]![0]).toMatchObject({ t: 'mode-select', mode: 'turns' });
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Active room turn', () => {
  beforeEach(() => {
    onCommand.mockClear();
    const view = { state: playing, you: 'b', skew: 0 };
    render(<ModePanel view={view} text={text} canPlay connected={connected} onCommand={onCommand} />, document.body);
  });

  it('marks the active turn in words and aria-current', () => {
    expect(document.querySelector('[aria-current="step"]')?.textContent).toContain('Player 2');
    expect(document.body.textContent).toContain(text.yourTurn);
    expect(document.body.textContent).toContain('Next: Player 3');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Active room turn pass', () => {
  beforeEach(() => {
    onCommand.mockClear();
    const view = { state: playing, you: 'b', skew: 0 };
    render(<ModePanel view={view} text={text} canPlay connected={connected} onCommand={onCommand} />, document.body);
    Array.from(document.querySelectorAll('button'))
      .find((b) => b.textContent === text.pass)!
      .click();
  });

  it('offers pass to the active player', () => {
    expect(onCommand).toHaveBeenCalledWith({ t: 'turn-pass', turnId: 4 });
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
