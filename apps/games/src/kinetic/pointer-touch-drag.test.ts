import { describe, expect, it, vi } from 'vitest';
import { bindBoardTouchDefaults, endTouch } from './pointer-touch.ts';
import { finishPartDrag, movePartDrag } from './part-drag.ts';
import { groupState } from './group-test-support.ts';
import { selectOnly } from './selection-state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

function fixture(onBoard: boolean) {
  const s = groupState();
  selectOnly(s, 'a');
  const base = { ...s.design.parts[0] };
  Object.assign(s, {
    placement: null,
    tool: 'select',
    drag: { id: base.id, x: base.x, y: base.y, startX: base.x, startY: base.y, base },
  });
  Object.assign(s.board, { ownerDocument: { elementFromPoint: () => (onBoard ? s.board : null) } });
  s.touch.add(1, { x: base.x, y: base.y }, s);
  return s;
}

function release(s: ReturnType<typeof fixture>, commit = true) {
  const event = { pointerId: 1, pointerType: 'touch', clientX: 180, clientY: 170 } as PointerEvent;
  const consumed = endTouch(s, event, commit);
  finishPartDrag(s, commit && !consumed, 'Move cancelled.');
}

describe('Captured touch drag release', () => {
  it('commits the final release position, even without a final move event', () => {
    const s = fixture(true);
    const base = s.design.parts[0];
    movePartDrag(s, { x: 140, y: 150 });
    s.touch.move(1, { x: 140, y: 150 });
    release(s);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({
      t: 'edit',
      base,
      part: { ...base, x: 180, y: 170 },
    });
  });

  it.each([false, true])('restores the saved part when capture ends over a control (commit=%s)', (commit) => {
    const s = fixture(false);
    movePartDrag(s, { x: 140, y: 150 });
    release(s, commit);
    expect(s.send).not.toHaveBeenCalled();
    expect(s.current.get('a')).toEqual(s.design.parts[0]);
    expect(s.touch.points.size).toBe(0);
  });

  it('does not save an interrupted drag even if the contact is still inside the canvas', () => {
    const s = fixture(true);
    movePartDrag(s, { x: 140, y: 150 });
    release(s, false);
    expect(s.send).not.toHaveBeenCalled();
    expect(s.current.get('a')).toEqual(s.design.parts[0]);
  });
});

describe('Canvas touch defaults', () => {
  it('cancels only cancelable legacy movement on the board, not control taps or pointer events', () => {
    const board = new EventTarget() as HTMLCanvasElement;
    const control = new EventTarget();
    bindBoardTouchDefaults(board);
    expect(board.dispatchEvent(new Event('touchmove', { cancelable: true }))).toBe(false);
    expect(board.dispatchEvent(new Event('touchmove'))).toBe(true);
    expect(board.dispatchEvent(new Event('pointermove', { cancelable: true }))).toBe(true);
    expect(board.dispatchEvent(new Event('touchend', { cancelable: true }))).toBe(true);
    expect(control.dispatchEvent(new Event('touchmove', { cancelable: true }))).toBe(true);
    expect(control.dispatchEvent(new Event('click', { cancelable: true }))).toBe(true);
  });
});
