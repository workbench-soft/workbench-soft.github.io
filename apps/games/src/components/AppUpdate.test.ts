// @vitest-environment jsdom
import { h, render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppUpdate } from './AppUpdate.ts';

const cancel = vi.fn<() => void>();
afterEach(() => {
  render(null, document.body);
  cancel.mockClear();
});

describe('Kinetic transfer with known size', () => {
  beforeEach(() => {
    render(
      h(AppUpdate, {
        bytes: 12500000,
        total: 50000000,
        lang: 'en',
        name: 'Kinetic',
        cancel: 'Cancel',
        onCancel: cancel,
      }),
      document.body,
    );
  });
  it('shows decimal MB and percent', () => {
    expect(document.body.textContent).toContain('25% · 12.5 / 50 MB');
    expect(document.querySelector('progress')?.value).toBe(25);
    expect(document.querySelector('progress')?.getAttribute('aria-label')).toBe('Kinetic');
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Kinetic transfer with unknown size', () => {
  beforeEach(() => {
    render(
      h(AppUpdate, { bytes: 12500000, total: -1, lang: 'ru', name: 'Kinetic', cancel: 'Отмена', onCancel: cancel }),
      document.body,
    );
  });
  it('does not claim a percentage for unknown sizes', () => {
    expect(document.body.textContent).toContain('12,5 MB');
    expect(document.body.textContent).not.toContain('%');
    expect(document.querySelector('progress')?.hasAttribute('value')).toBe(false);
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Cancelling a Kinetic transfer', () => {
  beforeEach(() => {
    render(
      h(AppUpdate, { bytes: 100, total: 500, lang: 'en', name: 'Kinetic', cancel: 'Cancel', onCancel: cancel }),
      document.body,
    );
    document.querySelector('button')?.click();
  });
  it('cancels exactly once', () => {
    expect(cancel).toHaveBeenCalledTimes(1);
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
