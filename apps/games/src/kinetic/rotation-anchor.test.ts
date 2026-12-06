import { describe, expect, it, vi } from 'vitest';
import { arrangeState } from './arrange-test-support.ts';
import { fitCamera, projectPoint, sceneBounds } from './viewport-fit.ts';
import { rotationHandle } from './rotation-handle.ts';
import { beginRotationDrag, moveRotationDrag } from './rotation-drag.ts';
import { rotationDrags } from './rotation-state.ts';
import { arrangedParts } from '../shared/machine-arrange-geometry.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
describe('Visible rotation hit region', () => {
  it.each([false, true])(
    'keeps a fitted tall group target fully visible without changing its pivot, orbit=%s',
    (orbit) => {
      const s = arrangeState();
      s.design.parts[0].y = 100;
      s.design.parts[1].y = 800;
      const bases = structuredClone(s.design.parts.slice(0, 2)),
        view = { yaw: 0.32, pitch: 0.38 };
      Object.assign(
        s,
        { width: 300, height: 400, orbit, ...view },
        fitCamera(sceneBounds(bases, [], orbit ? view : undefined), 300, 400),
      );
      const handle = rotationHandle(s)!;
      expect(handle.x).toBeGreaterThanOrEqual(22 - 1e-8);
      expect(handle.x).toBeLessThanOrEqual(s.width - 22 + 1e-8);
      expect(handle.y).toBeGreaterThanOrEqual(22 - 1e-8);
      expect(handle.y).toBeLessThanOrEqual(s.height - 22 + 1e-8);
      expect(handle.centre).toEqual({ x: 128, y: 450 });
      expect(beginRotationDrag(s, { clientX: handle.x, clientY: handle.y } as PointerEvent)).toBe(true);
      const angle = handle.offset + Math.PI / 2;
      moveRotationDrag(
        s,
        { x: handle.centre.x + Math.sin(angle) * handle.radius, y: handle.centre.y - Math.cos(angle) * handle.radius },
        true,
      );
      expect(rotationDrags.get(s)?.angle).toBeCloseTo(Math.PI / 2, 12);
      expect([...s.current.values()].slice(0, 2)).toEqual(arrangedParts(bases, { t: 'rotate', angle: Math.PI / 2 }));
      const active = rotationHandle(s)!,
        projected = projectPoint(
          {
            x: handle.centre.x + Math.sin(angle) * handle.radius,
            y: handle.centre.y - Math.cos(angle) * handle.radius,
          },
          orbit ? view : undefined,
        );
      expect(active.x).toBeCloseTo(projected.x * s.scale + s.ox, 10);
      expect(active.y).toBeCloseTo(projected.y * s.scale + s.oy, 10);
    },
  );
  it('accepts native input outside the visual disc but inside the 44px target', () => {
    const s = arrangeState(),
      handle = rotationHandle(s)!;
    expect(beginRotationDrag(s, { clientX: handle.x + 21, clientY: handle.y } as PointerEvent)).toBe(true);
  });
});
