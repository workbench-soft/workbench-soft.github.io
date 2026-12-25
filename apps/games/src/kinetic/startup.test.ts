// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STARTUP_TIMEOUT, startKinetic } from './startup.ts';
import { startupCopy } from './startup-copy.ts';

const screen = () => document.querySelector<HTMLElement>('[data-kinetic-startup]');
const status = () => document.querySelector('[data-startup-status]')?.textContent;
const retry = () => document.querySelector<HTMLButtonElement>('[data-startup-retry]');
const copy = startupCopy('ru');
const loading =
  '<main><section data-kinetic-startup><div data-startup-message><p data-startup-status></p>' +
  '<button data-startup-retry hidden></button></div></section></main>';

beforeEach(() => {
  localStorage.setItem('wg-lang', 'ru');
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  localStorage.clear();
  document.body.replaceChildren();
  document.documentElement.lang = 'en';
});

describe('Kinetic startup while the page loads', () => {
  beforeEach(() => {
    document.body.innerHTML = loading;
    void startKinetic(() => new Promise<void>(() => {}));
  });

  it('localizes the status', () => {
    expect(status()).toBe(copy.loading);
    expect(document.documentElement.lang).toBe('ru');
    expect(retry()?.hidden).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Kinetic startup after a rejected import', () => {
  beforeEach(async () => {
    document.body.innerHTML = loading;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await startKinetic(() => Promise.reject(new Error('offline')));
  });

  it('offers recovery', () => {
    expect(status()).toBe(copy.failed);
    expect(retry()?.hidden).toBe(false);
    expect(retry()?.textContent).toBe(copy.reload);
    expect(screen()?.dataset.failed).toBe('true');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Kinetic startup after the timeout', () => {
  beforeEach(async () => {
    document.body.innerHTML = loading;
    vi.useFakeTimers();
    void startKinetic(() => new Promise<void>(() => {}));
    await vi.advanceTimersByTimeAsync(STARTUP_TIMEOUT);
    vi.useRealTimers();
  });

  it('stops the animation and offers recovery', () => {
    expect(retry()?.hidden).toBe(false);
    expect(screen()?.dataset.failed).toBe('true');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
