import { beforeEach, describe, expect, it, vi } from 'vitest';
import { temporaryEditorFixture } from './temporary-editor-fixture';
import { finishSmart } from './editor/smart-selection';
import { refreshModifierHints } from './editor/pointer-modifiers';
import { renderOverlay } from './editor/selection-preview';
import { say } from './editor/tool-settings';
import { choose } from './editor/tool-palette';
import { setAltHeld, syncTemporaryTool } from './editor/temporary-tools';

let f: ReturnType<typeof temporaryEditorFixture>;
beforeEach(() => {
  f = temporaryEditorFixture();
});

describe('actual temporary-tool editor transitions', () => {
  it('does not install a return lock when a shared permission refuses temporary entry', () => {
    f.access.mockImplementation((tool) => ({ allowed: tool !== 'transform', reason: 'Unavailable' }));
    setAltHeld(true);
    expect(f.input.tool).toBe('brush');
    expect(f.input.altReturnTool).toBeNull();
    expect(f.palette).not.toHaveBeenCalled();
    setAltHeld(false);
    expect(choose('hand')).toBe(true);
    expect(f.input.tool).toBe('hand');
  });

  it('keeps a refused return pending and retries it without another Alt transition', () => {
    setAltHeld(true);
    f.shared.sharedHold = true;
    setAltHeld(false);
    expect(f.input.tool).toBe('transform');
    expect(f.input.altReturnTool).toBe('brush');
    expect(syncTemporaryTool()).toBe(false);
    f.shared.sharedHold = false;
    setAltHeld(false);
    expect(f.input.tool).toBe('brush');
    expect(f.input.altReturnTool).toBeNull();
    expect(f.palette.mock.calls.map(([tool]) => tool)).toEqual(['transform', 'brush']);
  });

  it('accepts a deliberate palette change after release and never restores an obsolete tool', () => {
    setAltHeld(true);
    expect(choose('eraser')).toBe(false);
    f.shared.sharedHold = true;
    setAltHeld(false);
    expect(choose('eraser')).toBe(false);
    expect(f.input.altReturnTool).toBe('brush');
    f.shared.sharedHold = false;
    expect(choose('eraser')).toBe(true);
    expect(f.input.altReturnTool).toBeNull();
    expect(syncTemporaryTool()).toBe(false);
    expect(f.input.tool).toBe('eraser');
    expect(f.input.lastNonMoveTool).toBe('eraser');
  });

  it('preserves recognition through temporary Smart/Move and cancels on a deliberate tool change', () => {
    f.input.tool = f.input.lastNonMoveTool = 'smart';
    f.input.smartPending = true;
    const request = f.input.smartRequest;
    setAltHeld(true);
    setAltHeld(false);
    expect(f.input.tool).toBe('smart');
    expect(f.input.smartRequest).toBe(request);
    expect(finishSmart).not.toHaveBeenCalled();
    expect(f.stop).not.toHaveBeenCalled();
    choose('brush');
    expect(finishSmart).toHaveBeenCalledWith('Recognition cancelled.');
    expect(f.input.smartRequest).toBe(request + 1);
    expect(f.stop).toHaveBeenCalledOnce();
  });

  it('does no presentation work for unchanged idle modifiers or repeated held Alt', () => {
    for (let n = 0; n < 50; n++) setAltHeld(false);
    expect(renderOverlay).not.toHaveBeenCalled();
    expect(refreshModifierHints).not.toHaveBeenCalled();
    expect(say).not.toHaveBeenCalled();
    setAltHeld(true);
    vi.clearAllMocks();
    for (let n = 0; n < 50; n++) setAltHeld(true);
    expect(renderOverlay).not.toHaveBeenCalled();
    expect(f.palette).not.toHaveBeenCalled();
    expect(refreshModifierHints).not.toHaveBeenCalled();
    expect(say).not.toHaveBeenCalled();
  });
});
