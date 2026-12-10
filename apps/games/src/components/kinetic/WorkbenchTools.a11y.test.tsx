// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ToolbarModel, ViewAction } from '../../kinetic/toolbar-model.ts';
import { WorkbenchTools } from './WorkbenchTools.tsx';

const model: ToolbarModel = {
  select: true,
  pan: false,
  link: false,
  orbit: false,
  quality: 'auto',
  outside: 0,
  canFitSelection: false,
  canLink: false,
};

afterEach(() => render(null, document.body));

describe('Localized workbench view controls', () => {
  it.each(['en-US', 'pt-BR'])('keeps the English controls for %s', async (locale) => {
    render(
      <WorkbenchTools model={model} onAction={vi.fn<(action: ViewAction) => void>()} locale={locale} />,
      document.body,
    );
    const fit = document.querySelector<HTMLButtonElement>('#zoom-reset')!;
    expect(fit.querySelector('.control-label')?.textContent).toBe('Fit all');
    expect(fit.querySelector('.control-name')?.textContent).toBe('Fit all — show entire mechanism');
    expect(fit.lang).toBe('en');
    await expect(document.body).toBeAccessible();
  });

  it('localizes French view controls', () => {
    render(
      <WorkbenchTools model={model} onAction={vi.fn<(action: ViewAction) => void>()} locale="fr-FR" />,
      document.body,
    );
    const fit = document.querySelector<HTMLButtonElement>('#zoom-reset')!;
    expect(fit.querySelector('.control-label')?.textContent).toBe('Tout voir');
    expect(fit.lang).toBe('fr');
  });

  it('localizes Russian view controls without changing camera actions or focus', async () => {
    const action = vi.fn<(action: ViewAction) => void>();
    render(<WorkbenchTools model={model} onAction={action} locale="ru-RU" />, document.body);
    const fit = document.querySelector<HTMLButtonElement>('#zoom-reset')!;
    const menu = document.querySelector<HTMLSelectElement>('#view-options')!;
    expect(fit.querySelector('.control-label')?.textContent).toBe('Обзор');
    expect(fit.querySelector('.control-name')?.textContent).toBe('Обзор — показать весь механизм');
    expect(menu.lang).toBe('ru');
    expect(menu.getAttribute('aria-label')).toContain('Качество 3D-графики');
    expect(menu.querySelector<HTMLOptionElement>('[value="fit-selection"]')?.disabled).toBe(true);
    expect(menu.querySelector('[value="quality-high"]')?.textContent).toBe('Высокое (чёткие детали)');
    fit.click();
    expect(action).toHaveBeenLastCalledWith('zoom-reset');
    menu.focus();
    menu.value = 'quality-high';
    menu.dispatchEvent(new Event('change', { bubbles: true }));
    expect(action).toHaveBeenLastCalledWith('quality-high');
    expect(menu.value).toBe('');
    render(<WorkbenchTools model={{ ...model, quality: 'high' }} onAction={action} locale="ru-RU" />, document.body);
    expect(document.activeElement).toBe(menu);
    expect(menu.querySelector('[value="quality-high"]')?.textContent).toContain('Текущее:');
    await expect(document.body).toBeAccessible();
  });
  it.each([
    ['en-US', 'Rotate left'],
    ['ru-RU', 'Повернуть влево'],
  ])('offers localized non-drag orbit actions only in 3D (%s)', async (locale, label) => {
    const action = vi.fn<(action: ViewAction) => void>();
    render(<WorkbenchTools model={model} onAction={action} locale={locale} />, document.body);
    const menu = document.querySelector<HTMLSelectElement>('#view-options')!;
    expect(menu.querySelector('[value="orbit-left"]')).toBeNull();
    menu.focus();
    render(<WorkbenchTools model={{ ...model, orbit: true }} onAction={action} locale={locale} />, document.body);
    expect(menu.querySelector('[value="orbit-left"]')?.textContent).toBe(label);
    for (const direction of ['left', 'right', 'up', 'down']) {
      const value = 'orbit-' + direction;
      expect(menu.querySelector(`[value="${value}"]`)).not.toBeNull();
      menu.value = value;
      menu.dispatchEvent(new Event('change', { bubbles: true }));
      expect(action).toHaveBeenLastCalledWith(value);
      expect(menu.value).toBe('');
    }
    expect(document.activeElement).toBe(menu);
    await expect(document.body).toBeAccessible();
    render(<WorkbenchTools model={model} onAction={action} locale={locale} />, document.body);
    expect(menu.querySelector('[value="orbit-left"]')).toBeNull();
    expect(document.activeElement).toBe(menu);
  });
});
