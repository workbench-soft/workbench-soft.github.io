import { expect, it } from 'vitest';
import { replayPlaybackCopy } from './replay-playback-copy.ts';

it('keeps existing English labels and numeric formats for unsupported locales', () => {
  const copy = replayPlaybackCopy('pt-BR');
  expect(copy.lang).toBe('en');
  expect(copy.timeline(90, 180)).toBe('1.50 seconds of 3.00 seconds');
  expect(copy.clock(90, 180)).toBe('1.50 / 3.00 s · tick 90');
  expect(copy.rate(0.25)).toBe('0.25×');
  expect(copy.previousLabel).toBe('−4 ticks, previous preview sample');
});
