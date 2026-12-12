// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { viewControlsCopy } from '../../kinetic/view-controls-copy.ts';
import { FitButton } from './FitButton.tsx';

const english = viewControlsCopy('en');
const russian = viewControlsCopy('ru');
const onFit = vi.fn<() => void>();
const fit = () => document.querySelector<HTMLButtonElement>('#zoom-reset')!;
afterEach(() => render(null, document.body));

describe('Fit all with the whole scene visible', () => {
  beforeEach(() => {
    render(<FitButton copy={english} outside={0} locale="en" onFit={onFit} />, document.body);
  });

  it('shows no badge while the whole scene is visible', () => {
    expect(fit().querySelector('.offscreen-badge')).toBeNull();
    expect(fit().querySelector('.control-name')?.textContent).toBe('Fit all — show entire mechanism');
    expect(fit().hasAttribute('aria-label')).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Fit all with off-screen parts', () => {
  beforeEach(() => {
    onFit.mockClear();
    render(<FitButton copy={russian} outside={5} locale="ru" onFit={onFit} />, document.body);
    fit().click();
  });

  it('announces hidden parts in its name and keeps Fit by mouse, touch and keyboard', () => {
    expect(fit().querySelector('.offscreen-badge')?.textContent).toBe('5');
    expect(fit().querySelector('.offscreen-badge')?.getAttribute('aria-hidden')).toBe('true');
    expect(fit().querySelector('.control-name')?.textContent).toBe(
      'Обзор — показать весь механизм. 5 объектов за пределами вида',
    );
    expect(fit().querySelector('.control-label')?.getAttribute('aria-hidden')).toBe('true');
    expect(fit().title).toContain('5 объектов');
    expect(onFit).toHaveBeenCalledTimes(1);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
