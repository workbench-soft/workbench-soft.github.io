// @vitest-environment jsdom
import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { PartAboutPanel } from './PartAboutPanel.tsx';

describe('Part About portal keyboard ownership', () => {
  it.each(['dialog', 'body', 'outside'] as const)('consumes Escape with %s focus and restores the opener', (focus) => {
    const library = document.createElement('aside');
    library.id = 'library-panel';
    const header = document.createElement('div');
    const panelBody = document.createElement('div');
    const grid = document.createElement('div');
    const opener = document.createElement('button');
    const mount = document.createElement('div');
    const overlay = document.createElement('div');
    const outside = document.createElement('button');
    overlay.id = 'part-about-overlay';
    outside.textContent = 'Canvas';
    grid.append(opener, mount);
    panelBody.append(grid);
    library.append(header, panelBody, overlay);
    document.body.append(library, outside);
    const onClose = vi.fn<() => void>();
    const windowListener = vi.fn<(event: KeyboardEvent) => void>();
    const documentListener = vi.fn<(event: KeyboardEvent) => void>(() => {
      library.hidden = true;
    });
    try {
      opener.focus();
      act(() => {
        render(h(PartAboutPanel, { kind: 'ball', trigger: { current: opener }, onClose, children: 'Details' }), mount);
      });
      const close = overlay.querySelector<HTMLButtonElement>('button')!;
      window.addEventListener('keydown', windowListener, true);
      document.addEventListener('keydown', documentListener);
      expect(document.activeElement).toBe(close);
      expect(header.hasAttribute('inert')).toBe(true);
      expect(panelBody.hasAttribute('inert')).toBe(true);
      if (focus === 'body') close.blur();
      if (focus === 'outside') outside.focus();
      const target = focus === 'body' ? document.body : focus === 'outside' ? outside : close;
      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      act(() => {
        target.dispatchEvent(event);
      });
      expect(event.defaultPrevented).toBe(true);
      expect(onClose).toHaveBeenCalledOnce();
      expect(windowListener).not.toHaveBeenCalled();
      expect(documentListener).not.toHaveBeenCalled();
      expect(library.hidden).toBe(false);
      act(() => render(null, mount));
      expect(header.hasAttribute('inert')).toBe(false);
      expect(panelBody.hasAttribute('inert')).toBe(false);
      expect(document.activeElement).toBe(opener);
    } finally {
      window.removeEventListener('keydown', windowListener, true);
      document.removeEventListener('keydown', documentListener);
      act(() => render(null, mount));
      library.remove();
      outside.remove();
    }
  });
});
