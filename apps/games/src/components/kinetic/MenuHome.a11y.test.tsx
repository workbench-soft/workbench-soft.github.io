// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MenuHome, type MenuMode } from './MenuHome.tsx';

afterEach(() => render(null, document.body));

describe('Main menu actions', () => {
  it('offers four clear modes without an editor, and only offers Continue for saved work', async () => {
    const select = vi.fn<(mode: MenuMode) => void>();
    const resume = vi.fn<() => void>();
    render(<MenuHome canContinue={false} busy={false} onSelect={select} onContinue={resume} />, document.body);
    const modes = [...document.querySelectorAll<HTMLButtonElement>('.menu-mode')];
    expect(modes.map((button) => button.dataset.menuMode)).toEqual(['campaigns', 'workshop', 'lessons', 'challenges']);
    expect(document.querySelector('.menu-continue')).toBeNull();
    expect(document.querySelector('canvas, #editor-layout')).toBeNull();
    modes[0]?.click();
    expect(select).toHaveBeenCalledWith('campaigns');
    render(<MenuHome canContinue busy={false} onSelect={select} onContinue={resume} />, document.body);
    document.querySelector<HTMLButtonElement>('.menu-continue')?.click();
    expect(resume).toHaveBeenCalledOnce();
    await expect(document.body).toBeAccessible();
  });
});
