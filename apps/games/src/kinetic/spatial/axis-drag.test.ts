import { describe, expect, it } from 'vitest';
import { Ray, Vector3 } from 'three';
import type { Part } from '../../shared/machine.ts';
import { axisMovedPart, axisParameter } from './axis-drag.ts';
import { AXES } from './types.ts';
import { hitMoveHandle, moveHandles } from './move-handles.ts';
import { aimCamera, makeCamera } from './views.ts';

const base: Part = { id: 'p', kind: 'ball', x: 13, y: 23, z: 33, a: 0 };
const center = [13, 23, 33] as const;

describe('world-axis move handles', () => {
  it.each(AXES)('moves only %s, keeps the grab offset and snaps only that axis', (axis) => {
    const i = AXES.indexOf(axis);
    const j = (i + 1) % 3;
    const ray = (delta: number) => {
      const origin = new Vector3(...center).setComponent(i, center[i] + delta).setComponent(j, center[j] + 100);
      return new Ray(origin, new Vector3().setComponent(j, -1));
    };
    const start = axisParameter(center, axis, ray(8));
    expect(start).toBe(8);
    const drag = { axis, start: start! };
    expect(axisMovedPart(base, drag, ray(8), 10)).toEqual(base);
    expect(axisMovedPart(base, drag, ray(22), 0)).toEqual({ ...base, [axis]: center[i] + 14 });
    expect(axisMovedPart(base, drag, ray(22), 10)).toEqual({ ...base, [axis]: Math.round((center[i] + 14) / 10) * 10 });
  });

  it('refuses an axis parallel to the viewing ray', () => {
    expect(axisParameter(center, 'x', new Ray(new Vector3(), new Vector3(1, 0, 0)))).toBeNull();
  });

  it('draws three individually pickable handles in perspective and two in a front view', () => {
    for (const view of ['perspective', 'front'] as const) {
      const camera = makeCamera(view);
      aimCamera(camera, { view, width: 800, height: 600, scale: 1, target: center, yaw: 0.7, pitch: 0.6 });
      const handles = moveHandles(camera, center, 800, 600, null);
      expect(handles.map((h) => h.axis)).toEqual(view === 'perspective' ? ['x', 'y', 'z'] : ['x', 'y']);
      for (const h of handles) expect(hitMoveHandle(handles, h.x, h.y)?.axis).toBe(h.axis);
      expect(hitMoveHandle(handles, 400, 300)).toBeUndefined();
    }
  });
});
