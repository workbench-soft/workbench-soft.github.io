// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MenuHome, type MenuMode } from './MenuHome.tsx';

const select = vi.fn<(mode: MenuMode) => void>();
const resume = vi.fn<() => void>();

afterEach(() => {
  render(null, document.body);
  select.mockClear();
  resume.mockClear();
});

describe('Main menu without saved work', () => {
  beforeEach(() => {
    render(<MenuHome canContinue={false} busy={false} onSelect={select} onContinue={resume} />, document.body);
    document.querySelector<HTMLButtonElement>('.menu-mode')?.click();
  });

  it('offers five clear modes without an editor or Continue', () => {
    const modes = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.menu-mode'),
      (button) => button.dataset.menuMode,
    );
    expect(modes).toEqual(['campaigns', 'workshop', 'workshop3d', 'lessons', 'challenges']);
    expect(document.querySelector('.menu-continue')).toBeNull();
    expect(document.querySelector('canvas, #editor-layout')).toBeNull();
    expect(select).toHaveBeenCalledWith('campaigns');
    for (const [mode, label] of [
      ['workshop', '2D'],
      ['workshop3d', '3D'],
    ] as const) {
      const button = document.querySelector<HTMLButtonElement>(`[data-menu-mode="${mode}"]`)!;
      expect(button.textContent).toContain(label);
      button.click();
      expect(select).toHaveBeenLastCalledWith(mode);
    }
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Main menu with saved work', () => {
  beforeEach(() => {
    render(<MenuHome canContinue busy={false} onSelect={select} onContinue={resume} />, document.body);
    document.querySelector<HTMLButtonElement>('.menu-continue')?.click();
  });

  it('offers Continue and resumes the saved work', () => {
    expect(resume).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
