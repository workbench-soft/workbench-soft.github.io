// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { performContextTool } from './context-tool-actions.ts';
import { performPartAction } from './part-actions-ui.ts';
import { performSelectionAction } from './selection-actions.ts';
import { selectionActionContext } from './selection-action-context.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { selectOnly } from './selection-state.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { revealPanel } from './panel-ui.ts';
import { revealPanelFocus } from './panel-focus.ts';

vi.mock('./part-actions-ui.ts', () => ({ performPartAction: vi.fn<typeof performPartAction>() }));
vi.mock('./selection-actions.ts', () => ({ performSelectionAction: vi.fn<typeof performSelectionAction>() }));
vi.mock('./panel-ui.ts', () => ({ revealPanel: vi.fn<typeof revealPanel>() }));
vi.mock('./panel-focus.ts', () => ({ revealPanelFocus: vi.fn<typeof revealPanelFocus>() }));

function state() {
  const s = selectionActionState();
  s.tool = 'select';
  s.placement = null;
  s.activePointer = null;
  selectOnly(s, 'a');
  return s;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe('KUX07 context action dispatch', () => {
  it('rejects an old callback after selection or revision changes and blocks pending rotations', () => {
    const s = state();
    const expected = selectionActionContext(s);
    selectOnly(s, 'b');
    performContextTool(s, 'rotate-right', expected);
    selectOnly(s, 'a');
    performContextTool(s, 'rotate-left', expected);
    const fresh = selectionActionContext(s);
    s.revision!.rev++;
    performContextTool(s, 'rotate-left', fresh);
    rememberSaveStatus(s, 'saving');
    performContextTool(s, 'rotate-right', selectionActionContext(s));
    expect(performPartAction).not.toHaveBeenCalled();
    rememberSaveStatus(s, 'saved');
    performContextTool(s, 'rotate-right', selectionActionContext(s));
    expect(performPartAction).toHaveBeenCalledExactlyOnceWith(s, 'rotate-right');
  });

  it('does not dispatch deletion after cancellation or a change during confirmation', () => {
    const s = state();
    const expected = selectionActionContext(s);
    const confirm = vi.spyOn(window, 'confirm');
    confirm.mockReturnValueOnce(false);
    confirm.mockImplementationOnce(() => {
      selectOnly(s, 'c');
      return true;
    });
    performContextTool(s, 'delete', expected);
    performContextTool(s, 'delete', expected);
    expect(performSelectionAction).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    const fresh = selectionActionContext(s);
    performContextTool(s, 'delete', fresh);
    expect(performSelectionAction).toHaveBeenCalledExactlyOnceWith(s, 'delete', fresh);
  });

  it('rechecks the active tool after the deletion confirmation', () => {
    const s = state();
    vi.spyOn(window, 'confirm').mockImplementation(() => {
      s.tool = 'link';
      return true;
    });
    performContextTool(s, 'delete', selectionActionContext(s));
    expect(performSelectionAction).not.toHaveBeenCalled();
  });

  it('does not focus a closed inspector after a quick Back', () => {
    vi.useFakeTimers();
    document.body.innerHTML = `<button id="other">Other</button><section id="inspector-panel" hidden>
      <h2 id="inspector-title" tabindex="-1">Inspector</h2></section>`;
    const s = state();
    const other = document.getElementById('other')!;
    other.focus();
    performContextTool(s, 'properties', selectionActionContext(s));
    expect(revealPanel).toHaveBeenCalledWith('inspector');
    vi.advanceTimersByTime(32);
    expect(revealPanelFocus).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(other);
  });
});
