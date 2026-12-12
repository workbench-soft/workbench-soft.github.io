// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReplayControls } from './ReplayControls.tsx';
import type { ReplayPlayback } from '../../kinetic/replay-playback.ts';

const player = {
  seek: vi.fn<(tick: number) => void>(),
  play: vi.fn<() => void>(),
  pause: vi.fn<() => void>(),
  speed: 1,
};
const props = { player: player as unknown as ReplayPlayback, tick: 90, end: 180, locale: 'ru-RU' };

afterEach(() => render(null, document.body));

describe('Replay seeking', () => {
  beforeEach(() => {
    player.seek.mockClear();
    render(<ReplayControls {...props} playing />, document.body);
    const controls = document.querySelector<HTMLElement>('.replay-controls')!;
    controls.querySelector<HTMLButtonElement>('[aria-label="−4 шага, предыдущий отсчёт повтора"]')!.click();
    controls.querySelector<HTMLButtonElement>('[aria-label="+4 шага, следующий отсчёт повтора"]')!.click();
    const timeline = document.querySelector<HTMLInputElement>('#replay-timeline')!;
    timeline.value = '120';
    timeline.dispatchEvent(new Event('input', { bubbles: true }));
  });

  it('steps and scrubs without changing the simulation commands', () => {
    expect(player.seek).toHaveBeenCalledWith(86);
    expect(player.seek).toHaveBeenCalledWith(94);
    expect(player.seek).toHaveBeenCalledWith(120);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Replay speed change', () => {
  beforeEach(() => {
    player.speed = 1;
    render(<ReplayControls {...props} playing />, document.body);
    const speed = document.querySelector<HTMLSelectElement>('#replay-speed')!;
    speed.value = '0.5';
    speed.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('sets the playback speed', () => {
    expect(player.speed).toBe(0.5);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
