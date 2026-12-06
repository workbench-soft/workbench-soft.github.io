import { describe, expect, it, vi } from 'vitest';
import { completeGesture } from './engine/gesture-completion';
import { completeInpaintMask, completeSelectionResize } from './engine/selection-gesture-completion';

function fixture(kind = 'brush') {
  const gesture = { kind, pointerId: 1, axis: { origin: 2 } };
  let current: typeof gesture | null = gesture;
  const calls: string[] = [];
  const effect = (name: string) =>
    vi.fn(() => {
      calls.push(name);
    });
  const ports = {
    current: () => current,
    discard: effect('discard'),
    flush: effect('flush'),
    move: effect('move'),
    clearGesture: () => {
      current = null;
      calls.push('clear');
    },
    clearGuides: effect('guides'),
    pointer: vi.fn(),
    axis: vi.fn(),
    flushView: effect('view'),
    resize: effect('resize'),
    stopPan: effect('stop'),
    releasePan: effect('release'),
    refreshPointer: effect('pointer'),
    mask: effect('mask'),
    selectionResize: effect('selection'),
    transform: effect('transform'),
    drawing: effect('drawing'),
  };
  return { gesture, calls, ports };
}
const event = { pointerId: 1, pointerType: 'pen', clientX: 10, clientY: 20, shiftKey: true };

describe('Paint gesture completion', () => {
  it('flushes pending samples and final movement before clearing and committing the gesture', () => {
    const f = fixture();
    completeGesture(event, false, f.ports);
    expect(f.calls).toEqual(['flush', 'move', 'clear', 'guides', 'pointer', 'drawing']);
    expect(f.ports.pointer).toHaveBeenCalledWith({ clientX: 10, clientY: 20 });
    expect(f.ports.axis).toHaveBeenCalledWith(f.gesture.axis);
    expect(f.ports.current()).toBeNull();
    expect(f.ports.drawing).toHaveBeenCalledWith(f.gesture, false);
  });
  it('ignores an unrelated pointer, and cancellation drops queued samples before rollback', () => {
    const f = fixture();
    completeGesture({ ...event, pointerId: 7 }, false, f.ports);
    expect(f.calls).toEqual([]);
    completeGesture({ pointerId: 1 }, true, f.ports);
    expect(f.calls).toEqual(['discard', 'clear', 'guides', 'pointer', 'drawing']);
    expect(f.ports.drawing).toHaveBeenCalledWith(f.gesture, true);
    expect(f.ports.pointer).toHaveBeenCalledWith(null);
    expect(f.ports.axis).toHaveBeenCalledWith(null);
  });
  it('releases pan after flushing viewport and clears touch hover state', () => {
    const f = fixture('pan');
    completeGesture({ ...event, pointerType: 'touch' }, false, f.ports);
    expect(f.calls).toEqual(['flush', 'move', 'clear', 'guides', 'view', 'resize', 'release']);
    expect(f.ports.pointer).toHaveBeenCalledWith(null);
    expect(f.ports.drawing).not.toHaveBeenCalled();
    const cancelled = fixture('pan');
    completeGesture({ pointerId: 1 }, true, cancelled.ports);
    expect(cancelled.ports.stopPan).toHaveBeenCalledOnce();
    expect(cancelled.ports.releasePan).not.toHaveBeenCalled();
  });
  it.each([
    ['inpaintBrush', 'mask'],
    ['inpaintMaskTransform', 'mask'],
    ['resize', 'selection'],
    ['transform', 'transform'],
  ])('routes %s to its dedicated completion', (kind, action) => {
    const f = fixture(kind);
    completeGesture(event, false, f.ports);
    expect(f.calls.at(-1)).toBe(action);
    expect(f.ports.drawing).not.toHaveBeenCalled();
    if (action === 'mask') expect(f.ports.pointer).not.toHaveBeenCalled();
  });
});

describe('Paint selection gesture completion', () => {
  it('restores cancelled masks and opens generation only for a committed nonempty mask', () => {
    const gesture = {};
    const ports = {
      restore: vi.fn(),
      clearStroke: vi.fn(),
      select: vi.fn(),
      updateBounds: vi.fn(),
      overlay: vi.fn(),
      pointer: vi.fn(),
      resize: vi.fn(),
      selected: vi.fn(() => true),
      open: vi.fn(),
    };
    completeInpaintMask(gesture, true, ports);
    expect(ports.restore).toHaveBeenCalledWith(gesture);
    expect(ports.open).not.toHaveBeenCalled();
    ports.selected.mockReturnValue(false);
    completeInpaintMask(gesture, false, ports);
    expect(ports.open).not.toHaveBeenCalled();
    ports.selected.mockReturnValue(true);
    completeInpaintMask(gesture, false, ports);
    expect(ports.open).toHaveBeenCalledOnce();
  });
  it('keeps the original snapshot for cancelled/no-op resize and marks only a changed commit', () => {
    const documentBefore = {};
    const bounds = { x: 1, y: 2, w: 3, h: 4 };
    const gesture = { documentBefore, bounds, target: { ...bounds } };
    const ports = {
      restore: vi.fn(),
      restoreMask: vi.fn(),
      markResize: vi.fn(),
      remember: vi.fn(),
      layers: vi.fn(),
      updateBounds: vi.fn(),
      render: vi.fn(),
      overlay: vi.fn(),
      resize: vi.fn(),
    };
    completeSelectionResize(gesture, false, ports);
    expect(ports.restore).toHaveBeenCalledWith(documentBefore);
    expect(ports.restoreMask).toHaveBeenCalledWith(gesture);
    expect(ports.remember).not.toHaveBeenCalled();
    gesture.target.w = 5;
    completeSelectionResize(gesture, true, ports);
    expect(ports.remember).not.toHaveBeenCalled();
    completeSelectionResize(gesture, false, ports);
    expect(ports.markResize).toHaveBeenCalledWith(documentBefore);
    expect(ports.remember).toHaveBeenCalledWith(documentBefore);
    expect(ports.layers).toHaveBeenCalledOnce();
  });
});
