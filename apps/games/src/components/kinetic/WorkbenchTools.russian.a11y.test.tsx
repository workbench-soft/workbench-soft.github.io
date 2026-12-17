// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

const action = vi.fn<(action: ViewAction) => void>();
const highQuality = { ...model, quality: 'high' as const };
const fit = () => document.querySelector<HTMLButtonElement>('#zoom-reset')!;
const menu = () => document.querySelector<HTMLSelectElement>('#view-options')!;

describe('Russian view controls', () => {
  beforeEach(() => {
    render(<WorkbenchTools model={model} onAction={action} locale="ru-RU" />, document.body);
  });

  it('localizes Russian view controls', () => {
    expect(fit().querySelector('.control-label')?.textContent).toBe('Обзор');
    expect(fit().querySelector('.control-name')?.textContent).toBe('Обзор — показать весь механизм');
    expect(menu().lang).toBe('ru');
    expect(menu().getAttribute('aria-label')).toContain('Качество 3D-графики');
    expect(menu().querySelector<HTMLOptionElement>('[value="fit-selection"]')?.disabled).toBe(true);
    expect(menu().querySelector('[value="quality-high"]')?.textContent).toBe('Высокое (чёткие детали)');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian fit all', () => {
  beforeEach(() => {
    action.mockClear();
    render(<WorkbenchTools model={model} onAction={action} locale="ru-RU" />, document.body);
    document.querySelector<HTMLButtonElement>('#zoom-reset')!.click();
  });

  it('keeps the camera action', () => {
    expect(action).toHaveBeenLastCalledWith('zoom-reset');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian quality change', () => {
  beforeEach(() => {
    action.mockClear();
    render(<WorkbenchTools model={model} onAction={action} locale="ru-RU" />, document.body);
    const options = document.querySelector<HTMLSelectElement>('#view-options')!;
    options.focus();
    options.value = 'quality-high';
    options.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('sends the quality action and resets the menu', () => {
    expect(action).toHaveBeenLastCalledWith('quality-high');
    expect(menu().value).toBe('');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian quality after the change', () => {
  beforeEach(() => {
    render(<WorkbenchTools model={model} onAction={action} locale="ru-RU" />, document.body);
    const options = document.querySelector<HTMLSelectElement>('#view-options')!;
    options.focus();
    options.value = 'quality-high';
    options.dispatchEvent(new Event('change', { bubbles: true }));
    render(<WorkbenchTools model={highQuality} onAction={action} locale="ru-RU" />, document.body);
  });

  it('keeps focus and marks the current quality', () => {
    expect(document.activeElement).toBe(menu());
    expect(menu().querySelector('[value="quality-high"]')?.textContent).toContain('Текущее:');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
