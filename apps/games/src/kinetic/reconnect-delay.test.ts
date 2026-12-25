import { expect, it } from 'vitest';
import { retryDelay } from './reconnect-timer.ts';

it('uses jitter within the exponential ceiling, including the capped interval', () => {
  expect(retryDelay(0, 0)).toBe(525);
  expect(retryDelay(1, 1)).toBe(1400);
  expect(retryDelay(99, 0)).toBe(7500);
  expect(retryDelay(99, 1)).toBe(10000);
});
