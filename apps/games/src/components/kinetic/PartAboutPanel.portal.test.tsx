// @vitest-environment jsdom
import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { PartAboutPanel } from './PartAboutPanel.tsx';

describe('Part About portal keyboard ownership', () => {
  it.each(['dialog', 'body'] as const)('consumes Escape with %s focus and restores the opener', (focus) => {
    const library = document.createElement('aside');
    library.id = 'library-panel';
    const grid = document.createElement('div');
    const opener = document.createElement('button');
    const mount = document.createElement('div');
    const overlay = document.createElement('div');
    overlay.id = 'part-about-overlay';
    grid.append(opener, mount);
    library.append(grid, overlay);
    document.body.append(library);
    const onClose = vi.fn<() => void>();
    const outer = vi.fn<(event: KeyboardEvent) => void>();
    document.addEventListener('keydown', outer);
    try {
      opener.focus();
      act(() => {
        render(h(PartAboutPanel, { kind: 'ball', trigger: { current: opener }, onClose, children: 'Details' }), mount);
      });
      const close = overlay.querySelector<HTMLButtonElement>('button')!;
      expect(document.activeElement).toBe(close);
      expect(grid.hasAttribute('inert')).toBe(true);
      if (focus === 'body') close.blur();
      const target = focus === 'body' ? document.body : close;
      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      act(() => {
        target.dispatchEvent(event);
      });
      expect(event.defaultPrevented).toBe(true);
      expect(onClose).toHaveBeenCalledOnce();
      expect(outer).not.toHaveBeenCalled();
      act(() => render(null, mount));
      expect(grid.hasAttribute('inert')).toBe(false);
      expect(document.activeElement).toBe(opener);
    } finally {
      document.removeEventListener('keydown', outer);
      act(() => render(null, mount));
      library.remove();
    }
  });
});
