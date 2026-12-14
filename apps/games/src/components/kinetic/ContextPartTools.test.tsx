// @vitest-environment jsdom
import { h, render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ContextToolAction } from '../../kinetic/context-tool-model.ts';
import { ContextPartTools } from './ContextPartTools.tsx';

afterEach(() => render(null, document.body));

describe('context part tools', () => {
  it('names every action and never invokes blocked edits', () => {
    const onAction = vi.fn<(action: ContextToolAction) => void>();
    render(
      h(ContextPartTools, {
        model: { count: 1, showRotate: true, rotate: false, delete: false },
        position: { left: 8, top: 8, cols: 5 },
        onAction,
      }),
      document.body,
    );
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('#context-part-tools button')];
    expect(buttons).toHaveLength(5);
    expect(buttons.every((b) => !!b.getAttribute('aria-label'))).toBe(true);
    document.getElementById('part-context-delete')?.click();
    document.getElementById('part-context-rotate-right')?.click();
    expect(onAction).not.toHaveBeenCalled();
    document.getElementById('part-context-properties')?.click();
    expect(onAction).toHaveBeenCalledWith('properties');
  });
});
