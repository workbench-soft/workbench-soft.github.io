// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ContextToolAction } from '../../kinetic/context-tool-model.ts';
import { ContextPartTools } from './ContextPartTools.tsx';

const onAction = vi.fn<(action: ContextToolAction) => void>();
const toolbar = () => document.getElementById('context-part-tools')!;

afterEach(() => {
  render(null, document.body);
  onAction.mockClear();
});

describe('context part tools with blocked edits', () => {
  beforeEach(() => {
    const model = { count: 1, showRotate: true, rotate: false, delete: false };
    render(
      <ContextPartTools model={model} position={{ left: 12.5, top: 80, cols: 5 }} onAction={onAction} />,
      document.body,
    );
    document.getElementById('part-context-delete')?.click();
    document.getElementById('part-context-rotate-right')?.click();
    document.getElementById('part-context-properties')?.click();
  });

  it('names every action and never invokes blocked edits', () => {
    expect([toolbar().style.left, toolbar().style.top]).toEqual(['12.5px', '80px']);
    const buttons = Array.from(toolbar().querySelectorAll('button'));
    expect(buttons).toHaveLength(5);
    expect(buttons.every((b) => !!b.getAttribute('aria-label'))).toBe(true);
    expect(onAction.mock.calls).toEqual([['properties']]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('suppressed context part tools', () => {
  beforeEach(() => {
    const model = { count: 1, showRotate: true, rotate: true, delete: true };
    render(
      <main>
        <h1>Workshop</h1>
        <ContextPartTools model={model} position={null} suppressed onAction={onAction} />
      </main>,
      document.body,
    );
    document.getElementById('part-context-delete')?.click();
    document.getElementById('part-context-rotate-right')?.click();
    document.getElementById('part-context-properties')?.click();
  });

  it('leaves the accessibility tree and keyboard sequence', () => {
    expect(toolbar().getAttribute('aria-hidden')).toBe('true');
    const buttons = Array.from(toolbar().querySelectorAll('button'));
    expect(buttons.length).toBeGreaterThan(0);
    expect(buttons.every((b) => b.tabIndex === -1 && b.getAttribute('aria-disabled') === 'true')).toBe(true);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
