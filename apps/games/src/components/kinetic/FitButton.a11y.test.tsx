// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { viewControlsCopy } from '../../kinetic/view-controls-copy.ts';
import { FitButton } from './FitButton.tsx';

afterEach(() => render(null, document.body));

describe('Fit all off-screen count', () => {
  it('shows no badge while the whole scene is visible', async () => {
    render(
      <FitButton copy={viewControlsCopy('en')} outside={0} locale="en" onFit={vi.fn<() => void>()} />,
      document.body,
    );
    const fit = document.querySelector<HTMLButtonElement>('#zoom-reset')!;
    expect(fit.querySelector('.offscreen-badge')).toBeNull();
    expect(fit.querySelector('.control-name')?.textContent).toBe('Fit all — show entire mechanism');
    expect(fit.hasAttribute('aria-label')).toBe(false);
    await expect(document.body).toBeAccessible();
  });

  it('announces hidden parts in its name and keeps Fit by mouse, touch and keyboard', async () => {
    const onFit = vi.fn<() => void>();
    render(<FitButton copy={viewControlsCopy('ru')} outside={5} locale="ru" onFit={onFit} />, document.body);
    const fit = document.querySelector<HTMLButtonElement>('#zoom-reset')!;
    expect(fit.querySelector('.offscreen-badge')?.textContent).toBe('5');
    expect(fit.querySelector('.offscreen-badge')?.getAttribute('aria-hidden')).toBe('true');
    expect(fit.querySelector('.control-name')?.textContent).toBe(
      'Обзор — показать весь механизм. 5 объектов за пределами вида',
    );
    expect(fit.querySelector('.control-label')?.getAttribute('aria-hidden')).toBe('true');
    expect(fit.title).toContain('5 объектов');
    fit.click();
    expect(onFit).toHaveBeenCalledTimes(1);
    await expect(document.body).toBeAccessible();
  });
});
