import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindPointers } from './pointer-input.ts';
import { placementState, setPlacementAngle } from './placement-test-support.ts';
import { updateFeedback } from './feedback-ui.ts';

vi.mock('./placement-ui.ts', () => ({ updatePlacement: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./library-drop-input.ts', () => ({ bindLibraryDrop: vi.fn<() => void>() }));

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

function fixture(pointerType = 'mouse') {
  const s = placementState();
  const board = Object.assign(new EventTarget(), s.board);
  Object.assign(board, { ownerDocument: { elementFromPoint: () => board } });
  const window = new EventTarget();
  vi.stubGlobal('window', window);
  Object.assign(s, { board });
  bindPointers(s);
  const pointer = (type: string, clientX = 360, clientY = 220, pointerId = 7) =>
    board.dispatchEvent(Object.assign(new Event(type), { pointerId, pointerType, button: 0, clientX, clientY }));
  return { s, board, window, pointer };
}

describe('Cancellable canvas placement', () => {
  it.each(['mouse', 'pen', 'touch'])('places once at the completed %s release position', (pointerType) => {
    const { s, pointer } = fixture(pointerType);
    pointer('pointerdown');
    expect(s.send).not.toHaveBeenCalled();
    pointer('pointerup', 370, 230, 9);
    expect(s.send).not.toHaveBeenCalled();
    pointer('pointerup', 372, 232);
    pointer('lostpointercapture');
    expect(s.send).toHaveBeenCalledExactlyOnceWith({
      t: 'put',
      part: expect.objectContaining({ kind: 'ramp', x: 372, y: 232 }),
    });
  });

  it.each(['pointercancel', 'lostpointercapture'])('ignores release after %s', (cancellation) => {
    const { s, pointer } = fixture();
    pointer('pointerdown');
    pointer(cancellation);
    pointer('pointerup');
    expect(s.send).not.toHaveBeenCalled();
  });

  it('ignores a release outside the canvas, Escape, or window blur', () => {
    const { s, board, window, pointer } = fixture();
    pointer('pointerdown');
    pointer('pointerup', -1);
    pointer('pointerdown');
    board.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' }));
    pointer('pointerup');
    pointer('pointerdown');
    window.dispatchEvent(new Event('blur'));
    pointer('pointerup');
    expect(s.send).not.toHaveBeenCalled();
  });

  it('rejects a gesture when the preview or authoritative revision changes before release', () => {
    const { s, pointer } = fixture();
    pointer('pointerdown');
    setPlacementAngle(s, '45');
    pointer('pointerup');
    pointer('pointerdown');
    s.revision = { ...s.revision!, rev: 6 };
    pointer('pointerup');
    expect(s.send).not.toHaveBeenCalled();
    expect(updateFeedback).toHaveBeenCalledTimes(2);
  });
});
