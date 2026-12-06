import { describe, expect, it } from 'vitest';
import { temporaryLocalFixture } from './temporary-local-fixture';

describe('local tool capture before shared attachment', () => {
  it.each([true, false])('captures the explicit tool with Alt held=%s and a pending return', (altHeld) => {
    const f = temporaryLocalFixture();
    Object.assign(f.input, { tool: 'transform', lastNonMoveTool: 'smart', altReturnTool: 'smart', altHeld });
    const local = f.ports.capture();
    expect(local.tool).toBe('smart');
    expect(local.lastNonMoveTool).toBe('smart');
    expect(local.state).toBe(f.snapshot);
    expect(f.input).toMatchObject({ tool: 'transform', altReturnTool: 'smart', altHeld });
    expect(f.transitions).toEqual([]);
  });

  it('preserves explicitly selected Move when it is the return target of another temporary tool', () => {
    const f = temporaryLocalFixture();
    Object.assign(f.input, {
      tool: 'pencil',
      lastNonMoveTool: 'pencil',
      altReturnTool: 'transform',
      altHeld: true,
    });
    expect(f.ports.capture().tool).toBe('transform');
  });

  it.each(['brush', 'transform', 'inpaint'])('captures the actual %s tool without a temporary return', (tool) => {
    const f = temporaryLocalFixture();
    f.input.tool = tool;
    expect(f.ports.capture().tool).toBe(tool);
    expect(f.transitions).toEqual([]);
  });
});
