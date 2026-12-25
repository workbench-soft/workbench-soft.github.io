// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STARTUP_TIMEOUT, startKinetic } from './startup.ts';

const screen = () => document.querySelector('[data-kinetic-startup]');
const game = '<main><h1>Workshop</h1></main>';
const loading = '<section data-kinetic-startup><div data-startup-message></div></section>';
let timers: number;

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('Kinetic startup handoff', () => {
  beforeEach(async () => {
    document.body.innerHTML = loading;
    await startKinetic(async () => {
      document.body.innerHTML = game;
    });
    timers = vi.getTimerCount();
    vi.useRealTimers();
  });

  it('hands off without a minimum delay', () => {
    expect(screen()).toBeNull();
    expect(timers).toBe(0);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Kinetic startup handoff after the timeout', () => {
  beforeEach(async () => {
    document.body.innerHTML = loading;
    const pending = startKinetic(async () => {
      await new Promise((resolve) => setTimeout(resolve, STARTUP_TIMEOUT + 1));
      document.body.innerHTML = game;
    });
    await vi.advanceTimersByTimeAsync(STARTUP_TIMEOUT + 1);
    await pending;
    vi.useRealTimers();
  });

  it('accepts the late page', () => {
    expect(screen()).toBeNull();
    expect(document.querySelector('h1')?.textContent).toBe('Workshop');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
