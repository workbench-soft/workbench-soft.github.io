import { describe, expect, it, vi } from 'vitest';
import { snapDirection } from '@workbench-soft/drawing-core';
import {
  directionalPoint,
  initializeDragModifiers,
  refreshDragModifiers,
} from '../../public/paint/modules/gesture-modifiers.js';

function setup(kind: string) {
  const gesture = { kind, start: { x: 0, y: 0 }, last: { x: 10, y: 20 }, pointerId: 1 };
  const refresh = vi.fn();
  const move = vi.fn();
  const point = (e: { clientX: number; clientY: number }) => ({ x: e.clientX, y: e.clientY });
  initializeDragModifiers(gesture, { clientX: 10, clientY: 20, pointerId: 1, shiftKey: false }, point, refresh);
  return {
    gesture,
    refresh,
    move,
    modifiers: (event: { key: string; shiftKey: boolean; repeat?: boolean }) =>
      refreshDragModifiers(gesture, event, point, refresh, move),
    direction: (p: { x: number; y: number }) => directionalPoint(gesture, p, true, gesture.last, snapDirection),
  };
}

describe('Paint modifier gestures', () => {
  it.each(['brush', 'pencil', 'eraser', 'clone', 'lasso', 'pan'])(
    'locks and displays %s immediately without drawing another segment',
    (kind) => {
      const api = setup(kind);
      api.modifiers({ key: 'Shift', shiftKey: true });
      expect(api.gesture).toMatchObject({ constrained: true, axis: { origin: { x: 10, y: 20 }, angle: null } });
      expect(api.refresh).toHaveBeenCalledTimes(2);
      expect(api.move).not.toHaveBeenCalled();
      expect(api.direction({ x: 40, y: 22 }).y).toBeCloseTo(20);
      expect(api.direction({ x: 45, y: 70 }).y).toBeCloseTo(20);
      api.modifiers({ key: 'Shift', shiftKey: false });
      expect(api.gesture).toMatchObject({ axis: null, constrained: false });
      expect(api.refresh).toHaveBeenCalledTimes(3);
    },
  );

  it.each(['rect', 'ellipse', 'rectSelect', 'ellipseSelect', 'line', 'arrow', 'transform', 'resize'])(
    'recomputes the %s preview on both modifier transitions',
    (kind) => {
      const api = setup(kind);
      api.modifiers({ key: 'Shift', shiftKey: true });
      api.modifiers({ key: 'Shift', shiftKey: true, repeat: true });
      api.modifiers({ key: 'Shift', shiftKey: false });
      expect(api.move).toHaveBeenCalledTimes(2);
    },
  );

  it('ignores modifier events for a different pointer and preserves an existing hover axis', () => {
    const axis = { origin: { x: 2, y: 5 }, angle: 0 };
    const gesture = { kind: 'brush', start: { x: 10, y: 5 }, pointerId: 1, axis };
    const point = (e: { clientX: number; clientY: number }) => ({ x: e.clientX, y: e.clientY });
    const refresh = vi.fn();
    initializeDragModifiers(gesture, { clientX: 10, clientY: 20, pointerId: 2, shiftKey: true }, point, refresh);
    expect(refresh).not.toHaveBeenCalled();
    initializeDragModifiers(gesture, { clientX: 10, clientY: 20, pointerId: 1, shiftKey: true }, point, refresh);
    expect(gesture.axis).toBe(axis);
    expect(gesture).toMatchObject({ pointerOffset: { x: 0, y: -15 } });
  });
});
