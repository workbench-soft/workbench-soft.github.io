import { describe, expect, it, vi } from 'vitest';
import { arrangeState } from './arrange-test-support.ts';
import { rotationHandle } from './rotation-handle.ts';
import { beginRotationDrag, moveRotationDrag } from './rotation-drag.ts';
import { finishRotationDrag, restoreRotationDrag } from './rotation-finish.ts';
import { rotationDrags } from './rotation-state.ts';
import { beginTouch } from './pointer-touch.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
describe('Rotation cancellation boundaries', () => {
  it('cancels before the second touch becomes a camera gesture', () => {
    const s = arrangeState(),
      handle = rotationHandle(s)!,
      before = structuredClone([...s.current.values()]);
    s.activePointer = null;
    s.board.setPointerCapture = vi.fn<() => void>();
    const first = { pointerId: 1, pointerType: 'touch', clientX: handle.x, clientY: handle.y } as PointerEvent;
    expect(beginTouch(s, first)).toBe(false);
    s.activePointer = 1;
    expect(beginRotationDrag(s, first)).toBe(true);
    moveRotationDrag(s, { x: handle.centre.x + handle.radius, y: handle.centre.y });
    expect(beginTouch(s, { ...first, pointerId: 2, clientX: handle.x + 80 } as PointerEvent)).toBe(true);
    expect(rotationDrags.has(s)).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
    expect([...s.current.values()]).toEqual(before);
  });
  it('never overwrites new authoritative poses when peer, phase or capability changes cancel a preview', () => {
    for (const change of [
      (s: ReturnType<typeof arrangeState>) => {
        s.revision!.rev++;
        s.design.parts[0].x += 10;
      },
      (s: ReturnType<typeof arrangeState>) => {
        s.phase = 'paused';
      },
      (s: ReturnType<typeof arrangeState>) => {
        s.revision!.editCapabilities = [];
      },
    ]) {
      const s = arrangeState(),
        handle = rotationHandle(s)!;
      beginRotationDrag(s, { clientX: handle.x, clientY: handle.y } as PointerEvent);
      moveRotationDrag(s, { x: handle.centre.x + handle.radius, y: handle.centre.y });
      change(s);
      for (const part of s.design.parts) s.current.set(part.id, { ...part });
      const authoritative = structuredClone([...s.current.values()]);
      restoreRotationDrag(s);
      expect(rotationDrags.has(s)).toBe(false);
      expect([...s.current.values()]).toEqual(authoritative);
      expect(finishRotationDrag(s, true)).toBe(false);
      expect(s.send).not.toHaveBeenCalled();
    }
  });
});
