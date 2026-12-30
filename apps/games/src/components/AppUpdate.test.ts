// @vitest-environment jsdom
import { h, render } from 'preact';
import { expect, it, vi } from 'vitest';
import { AppUpdate } from './AppUpdate.ts';

it('shows decimal MB, percent and accessible cancellation', () => {
  const host = document.createElement('div');
  const cancel = vi.fn<() => void>();
  render(
    h(AppUpdate, { bytes: 12500000, total: 50000000, lang: 'en', name: 'Kinetic', cancel: 'Cancel', onCancel: cancel }),
    host,
  );
  expect(host.textContent).toContain('25% · 12.5 / 50 MB');
  expect(host.querySelector('progress')?.value).toBe(25);
  expect(host.querySelector('progress')?.getAttribute('aria-label')).toBe('Kinetic');
  host.querySelector('button')?.click();
  expect(cancel).toHaveBeenCalledTimes(1);
});
it('does not claim a percentage for unknown sizes', () => {
  const host = document.createElement('div');
  render(
    h(AppUpdate, {
      bytes: 12500000,
      total: -1,
      lang: 'ru',
      name: 'Kinetic',
      cancel: 'Отмена',
      onCancel: () => undefined,
    }),
    host,
  );
  expect(host.textContent).toContain('12,5 MB');
  expect(host.textContent).not.toContain('%');
  expect(host.querySelector('progress')?.hasAttribute('value')).toBe(false);
});
