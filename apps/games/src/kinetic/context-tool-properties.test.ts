// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { performContextTool } from './context-tool-actions.ts';
import { selectionActionContext } from './selection-action-context.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { selectOnly } from './selection-state.ts';
import { revealPanel } from './panel-ui.ts';
import { revealPanelFocus } from './panel-focus.ts';

vi.mock('./panel-ui.ts', () => ({ revealPanel: vi.fn<() => void>() }));
vi.mock('./panel-focus.ts', () => ({ revealPanelFocus: vi.fn<() => void>() }));

const other = () => document.getElementById('other')!;

afterEach(() => {
  document.body.replaceChildren();
  vi.clearAllMocks();
});

describe('Properties of a part after a quick Back', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = `<main><button id="other">Other</button><section id="inspector-panel" hidden>
      <h2 id="inspector-title" tabindex="-1">Inspector</h2></section></main>`;
    const s = selectionActionState();
    Object.assign(s, { tool: 'select', placement: null, activePointer: null });
    selectOnly(s, 'a');
    other().focus();
    performContextTool(s, 'properties', selectionActionContext(s));
    vi.advanceTimersByTime(32);
    vi.useRealTimers();
  });

  it('does not focus the closed inspector', () => {
    expect(revealPanel).toHaveBeenCalledWith('inspector');
    expect(revealPanelFocus).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(other());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
