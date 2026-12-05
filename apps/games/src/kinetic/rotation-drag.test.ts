import { describe, expect, it, vi } from 'vitest';
import { arrangeState } from './arrange-test-support.ts';
import { rotationHandle } from './rotation-handle.ts';
import { beginRotationDrag, moveRotationDrag } from './rotation-drag.ts';
import { finishRotationDrag } from './rotation-finish.ts';
import { rotationDrags } from './rotation-state.ts';
import { arrangedParts } from '../shared/machine-arrange-geometry.ts';
import { cancelPointers } from './pointer-edit.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
describe('Rigid rotation gesture', () => {
  it.each([false, true])('keeps pointer hit and preview coherent in orbit=%s and commits once on release', (orbit) => {
    const s = arrangeState();
    Object.assign(s, { orbit, yaw: 0.32, pitch: 0.38, ox: 50, oy: 30, scale: 1.3 });
    const before = structuredClone(s.design),
      handle = rotationHandle(s)!;
    expect(beginRotationDrag(s, { clientX: handle.x, clientY: handle.y } as PointerEvent)).toBe(true);
    moveRotationDrag(s, { x: handle.centre.x + handle.radius, y: handle.centre.y }, true);
    expect(rotationDrags.get(s)?.angle).toBeCloseTo(Math.PI / 2, 12);
    expect([...s.current.values()].slice(0, 2)).toEqual(
      arrangedParts(before.parts.slice(0, 2), { t: 'rotate', angle: Math.PI / 2 }),
    );
    expect(s.design).toEqual(before);
    expect(s.send).not.toHaveBeenCalled();
    expect(finishRotationDrag(s, true)).toBe(true);
    expect(s.send).toHaveBeenCalledOnce();
    expect(rotationDrags.has(s)).toBe(false);
    expect(finishRotationDrag(s, true)).toBe(false);
    expect(s.send).toHaveBeenCalledOnce();
  });
  it('restores the complete preview on Escape, pointer cancellation and refused sends', () => {
    for (const cancel of ['escape', 'cancel', 'refused']) {
      const s = arrangeState(),
        before = structuredClone([...s.current.values()]),
        handle = rotationHandle(s)!;
      beginRotationDrag(s, { clientX: handle.x, clientY: handle.y } as PointerEvent);
      moveRotationDrag(s, { x: handle.centre.x + handle.radius, y: handle.centre.y });
      if (cancel === 'escape') cancelPointers(s);
      else if (cancel === 'cancel') finishRotationDrag(s, false);
      else {
        vi.mocked(s.send).mockReturnValue(false);
        finishRotationDrag(s, true);
      }
      expect([...s.current.values()]).toEqual(before);
      expect(rotationDrags.has(s)).toBe(false);
      expect(s.send).toHaveBeenCalledTimes(cancel === 'refused' ? 1 : 0);
    }
  });
});
