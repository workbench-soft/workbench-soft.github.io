import { afterEach, describe, expect, it, vi } from 'vitest';
import { temporaryEditorFixture } from './temporary-editor-fixture';
import { surfaces } from './editor/state-surfaces';
import { activateTool } from './editor/native-palette';
import { openAi } from './editor/inpaint-dialog';
import { resetKeyboardInput } from './editor/keyboard-events';
import { cancelNavigation } from './editor/pointer-events';
import { setAltHeld, syncTemporaryTool } from './editor/temporary-tools';

afterEach(() => {
  vi.mocked(cancelNavigation).mockReset();
});

describe('temporary tool control and focus boundaries', () => {
  it('does not focus the canvas or open Inpaint after a rejected tool activation', () => {
    const f = temporaryEditorFixture();
    f.input.selected = true;
    f.access.mockReturnValue({ allowed: false, reason: 'Read-only project' });
    activateTool('inpaint', true);
    expect(f.input.tool).toBe('brush');
    expect(surfaces.stage.focus).not.toHaveBeenCalled();
    expect(openAi).not.toHaveBeenCalled();
    f.access.mockReturnValue({ allowed: true, reason: null });
    activateTool('inpaint', true);
    expect(f.input.tool).toBe('inpaint');
    expect(surfaces.stage.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(openAi).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('clears held modifiers before gesture cancellation can retry the temporary return', () => {
    const f = temporaryEditorFixture();
    setAltHeld(true);
    f.input.gesture = { kind: 'pan', pointerId: 1, x: 0, y: 0 };
    f.input.touches.set(1, { x: 4, y: 6 });
    f.input.space = f.input.shiftHeld = f.input.commandHeld = true;
    f.input.clonePointer = { clientX: 5, clientY: 7 };
    f.input.hoverLock.axis = { origin: { x: 0, y: 0 }, angle: 0 };
    vi.mocked(cancelNavigation).mockImplementation(() => {
      expect(f.input).toMatchObject({ altHeld: false, space: false, shiftHeld: false, commandHeld: false });
      expect(f.input.clonePointer).toBeNull();
      expect(f.input.hoverLock.axis).toBeNull();
      f.input.gesture = null;
      f.input.touches.clear();
      syncTemporaryTool();
    });
    resetKeyboardInput();
    expect(cancelNavigation).toHaveBeenCalledOnce();
    expect(f.input.tool).toBe('brush');
    expect(f.input.altReturnTool).toBeNull();
    expect(f.palette.mock.calls.map(([tool]) => tool)).toEqual(['transform', 'brush']);
  });
});
