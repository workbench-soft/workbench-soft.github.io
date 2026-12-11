// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, expect, it, vi } from 'vitest';
import { ReplayControls } from './ReplayControls.tsx';
import type { ReplayPlayback } from '../../kinetic/replay-playback.ts';
import { replayPlaybackCopy } from '../../kinetic/replay-playback-copy.ts';

afterEach(() => render(null, document.body));

it('localizes the timeline, speed and transport without changing the simulation commands', async () => {
  const player = {
    seek: vi.fn<(tick: number) => void>(),
    play: vi.fn<() => void>(),
    pause: vi.fn<() => void>(),
    speed: 1,
  };
  const props = { player: player as unknown as ReplayPlayback, tick: 90, end: 180, locale: 'ru-RU' };
  render(<ReplayControls {...props} playing={false} />, document.body);
  const controls = document.querySelector<HTMLElement>('.replay-controls')!;
  const timeline = document.querySelector<HTMLInputElement>('#replay-timeline')!;
  const play = document.querySelector<HTMLButtonElement>('#replay-play')!;
  const speed = document.querySelector<HTMLSelectElement>('#replay-speed')!;
  expect(controls.lang).toBe('ru');
  expect(timeline.getAttribute('aria-valuetext')).toBe('1,50 с из 3,00 с');
  expect(timeline.value).toBe('90');
  expect(speed.options[0].textContent).toBe('0,25×');
  play.focus();
  play.click();
  expect(player.play).toHaveBeenCalledOnce();
  render(<ReplayControls {...props} playing />, document.body);
  expect(document.activeElement).toBe(play);
  expect(play.textContent).toBe('Пауза');
  expect(play.getAttribute('aria-pressed')).toBe('true');
  play.click();
  expect(player.pause).toHaveBeenCalledOnce();
  controls.querySelector<HTMLButtonElement>('[aria-label="−4 шага, предыдущий отсчёт повтора"]')!.click();
  expect(player.seek).toHaveBeenCalledWith(86);
  controls.querySelector<HTMLButtonElement>('[aria-label="+4 шага, следующий отсчёт повтора"]')!.click();
  expect(player.seek).toHaveBeenCalledWith(94);
  timeline.value = '120';
  timeline.dispatchEvent(new Event('input', { bubbles: true }));
  expect(player.seek).toHaveBeenCalledWith(120);
  speed.value = '0.5';
  speed.dispatchEvent(new Event('change', { bubbles: true }));
  expect(player.speed).toBe(0.5);
  await expect(document.body).toBeAccessible();
});

it('keeps existing English labels and numeric formats for unsupported locales', () => {
  const copy = replayPlaybackCopy('pt-BR');
  expect(copy.lang).toBe('en');
  expect(copy.timeline(90, 180)).toBe('1.50 seconds of 3.00 seconds');
  expect(copy.clock(90, 180)).toBe('1.50 / 3.00 s · tick 90');
  expect(copy.rate(0.25)).toBe('0.25×');
  expect(copy.previousLabel).toBe('−4 ticks, previous preview sample');
});
