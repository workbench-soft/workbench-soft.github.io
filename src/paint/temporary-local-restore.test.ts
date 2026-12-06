import { describe, expect, it } from 'vitest';
import { temporaryLocalFixture } from './temporary-local-fixture';
import { temporaryToolTransition } from './engine/temporary-tool';

describe('temporary tools across shared ownership changes', () => {
  it.each(['writer', 'viewer'])('enters a %s room without restoring the old temporary tool', (role) => {
    const f = temporaryLocalFixture();
    Object.assign(f.input, { tool: 'transform', altReturnTool: 'smart', altHeld: true });
    f.access.mockReturnValue({ allowed: role === 'writer', reason: null });
    f.ports.enter(f.snapshot);
    expect(f.restoring).toEqual([{ altHeld: false, returnTool: null }]);
    expect(f.transitions).toEqual([{ tool: role === 'writer' ? 'brush' : 'hand', altHeld: false, returnTool: null }]);
    expect(f.effects).toEqual(['restore', 'choose']);
    expect(f.input.altHeld).toBe(false);
    expect(f.input.altReturnTool).toBeNull();
  });

  it.each([true, false])('restores the explicit local tool with shared Alt held=%s', (altHeld) => {
    const f = temporaryLocalFixture();
    Object.assign(f.input, { tool: 'smart', lastNonMoveTool: 'smart' });
    const local = f.ports.capture();
    Object.assign(f.input, { tool: 'transform', lastNonMoveTool: 'eraser', altReturnTool: 'eraser', altHeld });
    f.ports.restore(local);
    expect(f.restoring).toEqual([{ altHeld: false, returnTool: null }]);
    expect(f.transitions).toEqual([{ tool: 'smart', altHeld: false, returnTool: null }]);
    expect(f.effects).toEqual(['restore', 'choose']);
    expect(f.input).toMatchObject({ tool: 'smart', lastNonMoveTool: 'smart', altHeld: false, altReturnTool: null });
    expect(f.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(
      temporaryToolTransition({
        tool: f.input.tool,
        lastNonMoveTool: f.input.lastNonMoveTool,
        returnTool: f.input.altReturnTool,
        altHeld: f.input.altHeld,
        gesture: false,
        touches: false,
      }),
    ).toBeNull();
  });

  it('preserves the original last drawing tool when leaving restores an explicitly selected Move', () => {
    const f = temporaryLocalFixture();
    Object.assign(f.input, { tool: 'transform', lastNonMoveTool: 'pencil' });
    const local = f.ports.capture();
    Object.assign(f.input, { tool: 'eraser', lastNonMoveTool: 'eraser', altReturnTool: 'transform', altHeld: true });
    f.ports.restore(local);
    expect(f.input).toMatchObject({
      tool: 'transform',
      lastNonMoveTool: 'pencil',
      altHeld: false,
      altReturnTool: null,
    });
    expect(f.transitions).toHaveLength(1);
  });
});
