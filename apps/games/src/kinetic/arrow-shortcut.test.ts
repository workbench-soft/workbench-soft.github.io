import { describe, expect, it, vi } from 'vitest';
import { handleArrowShortcut } from './arrow-shortcut.ts';

function fixture(tool: 'pan' | 'select' | 'link' = 'pan') {
  return {
    tool,
    activePointer: null as number | null,
    touch: { points: new Map<number, { x: number; y: number }>() },
    ox: 100,
    oy: 200,
    velocity: { x: 2, y: 3 },
    invalidate: vi.fn<() => void>(),
  };
}

function key(name: string, shiftKey = false, repeat = false) {
  return { key: name, shiftKey, repeat, preventDefault: vi.fn<() => void>() };
}

describe('Canvas arrow shortcuts', () => {
  it('pans the camera without editing selected parts and cancels inertia', () => {
    const state = fixture();
    const move = vi.fn<(x: number, y: number) => void>();
    const left = key('ArrowLeft');
    expect(handleArrowShortcut(state, left, move)).toBe(true);
    expect(left.preventDefault).toHaveBeenCalledOnce();
    expect(state).toMatchObject({ ox: 148, oy: 200, velocity: { x: 0, y: 0 } });
    expect(state.invalidate).toHaveBeenCalledOnce();
    expect(move).not.toHaveBeenCalled();
  });

  it('supports fine and repeated camera movement in both axes', () => {
    const state = fixture();
    const move = vi.fn<(x: number, y: number) => void>();
    handleArrowShortcut(state, key('ArrowDown', true, true), move);
    handleArrowShortcut(state, key('ArrowRight', false, true), move);
    handleArrowShortcut(state, key('ArrowUp'), move);
    expect(state).toMatchObject({ ox: 52, oy: 236 });
    expect(state.invalidate).toHaveBeenCalledTimes(3);
    expect(move).not.toHaveBeenCalled();
  });

  it('leaves active pointer and touch gestures alone', () => {
    const state = fixture();
    const move = vi.fn<(x: number, y: number) => void>();
    state.activePointer = 1;
    expect(handleArrowShortcut(state, key('ArrowLeft'), move)).toBe(true);
    state.activePointer = null;
    state.touch.points.set(1, { x: 0, y: 0 });
    expect(handleArrowShortcut(state, key('ArrowUp'), move)).toBe(true);
    expect(state).toMatchObject({ ox: 100, oy: 200 });
    expect(state.invalidate).not.toHaveBeenCalled();
    expect(move).not.toHaveBeenCalled();
  });

  it.each(['select', 'link'] as const)('preserves existing %s editing increments', (tool) => {
    const state = fixture(tool);
    const move = vi.fn<(x: number, y: number) => void>();
    handleArrowShortcut(state, key('ArrowRight'), move);
    handleArrowShortcut(state, key('ArrowUp', true), move);
    handleArrowShortcut(state, key('ArrowDown', false, true), move);
    expect(move.mock.calls).toEqual([
      [10, 0],
      [0, -1],
    ]);
    expect(state).toMatchObject({ ox: 100, oy: 200 });
    expect(state.invalidate).not.toHaveBeenCalled();
  });

  it('does not intercept unrelated keys', () => {
    const state = fixture();
    const event = key('Enter');
    expect(handleArrowShortcut(state, event, vi.fn<(x: number, y: number) => void>())).toBe(false);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });
});
