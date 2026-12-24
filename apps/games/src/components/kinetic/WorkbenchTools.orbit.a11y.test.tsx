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
const orbit = { ...model, orbit: true };
const menu = () => document.querySelector<HTMLSelectElement>('#view-options')!;
let flatOption: Element | null = null;
let valuesAfterChange: string[] = [];

describe('Orbit actions in 3D (en-US)', () => {
  beforeEach(() => {
    action.mockClear();
    valuesAfterChange = [];
    render(<WorkbenchTools model={model} onAction={action} locale="en-US" />, document.body);
    flatOption = document.querySelector('#view-options [value="orbit-left"]');
    const options = document.querySelector<HTMLSelectElement>('#view-options')!;
    options.focus();
    render(<WorkbenchTools model={orbit} onAction={action} locale="en-US" />, document.body);
    for (const direction of ['left', 'right', 'up', 'down']) {
      options.value = 'orbit-' + direction;
      options.dispatchEvent(new Event('change', { bubbles: true }));
      valuesAfterChange = [...valuesAfterChange, options.value];
    }
  });

  it('offers localized non-drag orbit actions only in 3D (en-US)', () => {
    expect(flatOption).toBeNull();
    expect(menu().querySelector('[value="orbit-left"]')?.textContent).toBe('Rotate left');
    for (const direction of ['left', 'right', 'up', 'down']) {
      expect(menu().querySelector(`[value="orbit-${direction}"]`)).not.toBeNull();
    }
    expect(action.mock.calls).toEqual([['orbit-left'], ['orbit-right'], ['orbit-up'], ['orbit-down']]);
    expect(valuesAfterChange).toEqual(['', '', '', '']);
    expect(document.activeElement).toBe(menu());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Orientation reset in 3D (en-US)', () => {
  beforeEach(() => {
    action.mockClear();
    render(<WorkbenchTools model={orbit} onAction={action} locale="en-US" />, document.body);
    const options = document.querySelector<HTMLSelectElement>('#view-options')!;
    options.focus();
    options.value = 'reset-orientation';
    options.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('resets orientation through the menu without changing mode', () => {
    expect(menu().querySelector('[value="reset-orientation"]')?.textContent).toBe('Reset orientation');
    expect(action.mock.calls).toEqual([['reset-orientation']]);
    expect(menu().value).toBe('');
    expect(document.activeElement).toBe(menu());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Orbit actions back in 2D (en-US)', () => {
  beforeEach(() => {
    render(<WorkbenchTools model={model} onAction={action} locale="en-US" />, document.body);
    document.querySelector<HTMLSelectElement>('#view-options')!.focus();
    render(<WorkbenchTools model={orbit} onAction={action} locale="en-US" />, document.body);
    render(<WorkbenchTools model={model} onAction={action} locale="en-US" />, document.body);
  });

  it('removes the orbit actions and keeps focus (en-US)', () => {
    expect(menu().querySelector('[value="orbit-left"]')).toBeNull();
    expect(document.activeElement).toBe(menu());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
