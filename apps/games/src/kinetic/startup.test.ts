// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STARTUP_TIMEOUT, startKinetic } from './startup.ts';
import { startupCopy } from './startup-copy.ts';

const screen = () => document.querySelector<HTMLElement>('[data-kinetic-startup]')!;
const status = () => screen().querySelector('[data-startup-status]')?.textContent;
const retry = () => screen().querySelector<HTMLButtonElement>('[data-startup-retry]')!;

describe('Kinetic startup', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.setItem('wg-lang', 'ru');
    document.body.innerHTML =
      '<section data-kinetic-startup><div data-startup-message><p data-startup-status></p>' +
      '<button data-startup-retry hidden></button></div></section>';
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.clear();
    document.body.replaceChildren();
    document.documentElement.lang = 'en';
  });

  it('localizes the status and hands off without a minimum delay', async () => {
    const loading = startKinetic(async () => {
      expect(status()).toBe(startupCopy('ru').loading);
      expect(document.documentElement.lang).toBe('ru');
      expect(retry().hidden).toBe(true);
      screen().remove();
    });
    await loading;
    expect(screen()).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('offers recovery on a rejected startup import', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await startKinetic(async () => {
      throw new Error('offline');
    });
    expect(status()).toBe(startupCopy('ru').failed);
    expect(retry().hidden).toBe(false);
    expect(retry().textContent).toBe(startupCopy('ru').reload);
    expect(screen().dataset.failed).toBe('true');
  });

  it('stops the animation after the timeout but accepts a late handoff', async () => {
    let complete!: () => void;
    const pending = startKinetic(
      () =>
        new Promise<void>((resolve) => {
          complete = resolve;
        }),
    );
    await vi.advanceTimersByTimeAsync(STARTUP_TIMEOUT);
    expect(retry().hidden).toBe(false);
    expect(screen().dataset.failed).toBe('true');
    screen().remove();
    complete();
    await pending;
    expect(screen()).toBeNull();
  });
});
