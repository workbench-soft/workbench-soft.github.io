// @vitest-environment jsdom
import { h, render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ContextToolAction } from '../../kinetic/context-tool-model.ts';
import { ContextPartTools } from './ContextPartTools.tsx';

afterEach(() => render(null, document.body));

describe('context part tools', () => {
  it('names every action and never invokes blocked edits', async () => {
    const onAction = vi.fn<(action: ContextToolAction) => void>();
    render(
      h(ContextPartTools, {
        model: { count: 1, showRotate: true, rotate: false, delete: false },
        position: { left: 12.5, top: 80, cols: 5 },
        onAction,
      }),
      document.body,
    );
    const toolbar = document.getElementById('context-part-tools')!;
    expect(toolbar.style.left).toBe('12.5px');
    expect(toolbar.style.top).toBe('80px');
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('#context-part-tools button')];
    expect(buttons).toHaveLength(5);
    expect(buttons.every((b) => !!b.getAttribute('aria-label'))).toBe(true);
    document.getElementById('part-context-delete')?.click();
    document.getElementById('part-context-rotate-right')?.click();
    expect(onAction).not.toHaveBeenCalled();
    document.getElementById('part-context-properties')?.click();
    expect(onAction).toHaveBeenCalledWith('properties');
    await expect(document.body).toBeAccessible();
  });

  it('removes a suppressed dock from the accessibility tree and keyboard sequence', () => {
    const onAction = vi.fn<(action: ContextToolAction) => void>();
    render(
      h(ContextPartTools, {
        model: { count: 1, showRotate: true, rotate: true, delete: true },
        position: null,
        suppressed: true,
        onAction,
      }),
      document.body,
    );
    const toolbar = document.getElementById('context-part-tools')!;
    expect(toolbar.getAttribute('aria-hidden')).toBe('true');
    for (const button of toolbar.querySelectorAll('button')) {
      expect(button.tabIndex).toBe(-1);
      expect(button.getAttribute('aria-disabled')).toBe('true');
      button.click();
    }
    expect(onAction).not.toHaveBeenCalled();
  });
});
