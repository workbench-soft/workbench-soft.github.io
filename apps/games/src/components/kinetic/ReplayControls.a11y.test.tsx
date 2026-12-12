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
const play = () => document.querySelector<HTMLButtonElement>('#replay-play')!;

afterEach(() => render(null, document.body));

describe('Russian replay controls', () => {
  beforeEach(() => {
    render(<ReplayControls {...props} playing={false} />, document.body);
  });

  it('localizes the timeline and speed', () => {
    const timeline = document.querySelector<HTMLInputElement>('#replay-timeline')!;
    expect(document.querySelector<HTMLElement>('.replay-controls')!.lang).toBe('ru');
    expect(timeline.getAttribute('aria-valuetext')).toBe('1,50 с из 3,00 с');
    expect(timeline.value).toBe('90');
    expect(document.querySelector<HTMLSelectElement>('#replay-speed')!.options[0]!.textContent).toBe('0,25×');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Replay play', () => {
  beforeEach(() => {
    player.play.mockClear();
    player.pause.mockClear();
    render(<ReplayControls {...props} playing={false} />, document.body);
    const button = document.querySelector<HTMLButtonElement>('#replay-play')!;
    button.focus();
    button.click();
    render(<ReplayControls {...props} playing />, document.body);
  });

  it('plays and then offers pause on the same focused button', () => {
    expect(player.play).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(play());
    expect(play().textContent).toBe('Пауза');
    expect(play().getAttribute('aria-pressed')).toBe('true');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Replay pause', () => {
  beforeEach(() => {
    player.pause.mockClear();
    render(<ReplayControls {...props} playing={false} />, document.body);
    document.querySelector<HTMLButtonElement>('#replay-play')!.click();
    render(<ReplayControls {...props} playing />, document.body);
    document.querySelector<HTMLButtonElement>('#replay-play')!.click();
  });

  it('pauses from the same button', () => {
    expect(player.pause).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
