// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModePanel } from './ModePanel.tsx';
import { freeMode, type ModeState } from '../../shared/machine-mode-types.ts';
import type { ModeCommand } from '../../shared/machine-mode-command.ts';
import { modeCopy } from '../../kinetic/mode-copy.ts';

const text = modeCopy('en');
const onCommand = vi.fn<(cmd: ModeCommand) => void>();
const show = (state: ModeState) =>
  render(
    <ModePanel
      view={{ state, you: 'b', skew: 0 }}
      text={text}
      canPlay
      connected={new Set(['h', 'b'])}
      onCommand={onCommand}
    />,
    document.body,
  );

afterEach(() => render(null, document.body));

// Free cooperation is always 'playing', so the setup must not wait for another phase.
describe('Room mode pick from free cooperation', () => {
  beforeEach(() => {
    onCommand.mockClear();
    show({ ...freeMode(-1), players: [] });
    document.querySelector<HTMLButtonElement>('fieldset button')!.click();
  });

  it('offers the mode choice', () => {
    expect(onCommand.mock.calls[0]![0]).toMatchObject({ t: 'mode-select', mode: 'free' });
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Free cooperation hosted by someone else', () => {
  beforeEach(() => show({ ...freeMode(-1), host: 'h', players: [] }));

  it('leaves the mode choice to the host', () => {
    expect(document.querySelector('fieldset')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Lobby toggle when not ready', () => {
  beforeEach(() => {
    const players = [{ participantId: 'b', ready: false, joined: 1 }];
    show({ ...freeMode(-1), host: 'h', mode: 'turns', phase: 'lobby', players });
  });

  it('keeps its name and reports the state through aria-pressed', () => {
    const toggle = document.querySelector('[aria-pressed]');
    expect([toggle?.textContent, toggle?.getAttribute('aria-pressed')]).toEqual([text.ready, 'false']);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Lobby toggle when ready', () => {
  beforeEach(() => {
    const players = [{ participantId: 'b', ready: true, joined: 1 }];
    show({ ...freeMode(-1), host: 'h', mode: 'turns', phase: 'lobby', players });
  });

  it('keeps its name and reports the state through aria-pressed', () => {
    const toggle = document.querySelector('[aria-pressed]');
    expect([toggle?.textContent, toggle?.getAttribute('aria-pressed')]).toEqual([text.ready, 'true']);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
