import { describe, expect, it } from 'vitest';
import type { Part } from '../../shared/machine.ts';
import type { EditorState } from '../state.ts';
import { spatialSession } from './session.ts';
import { compassView, spatialViewAction } from './view-actions.ts';
import { DEFAULT_SPATIAL_VIEW } from './view-store.ts';

const part = (id: string, x: number, z: number) => ({ id, kind: 'ball', x, y: 300, z, a: 0 }) as Part;
const editor = (parts: Part[], selected = '') =>
  ({
    design: { parts, space: 'spatial' },
    level: -1,
    selected,
    selectedIds: new Set<string>(),
    width: 400,
    height: 800,
    invalidate() {},
  }) as unknown as EditorState;

describe('view buttons in the 3D workshop', () => {
  it('zooms within the limits', () => {
    const s = editor([]);
    const { scale } = spatialSession(s);
    spatialViewAction(s, 'zoom-in');
    expect(spatialSession(s).scale).toBeCloseTo(scale * 1.25);
    for (let turn = 0; turn < 40; turn++) spatialViewAction(s, 'zoom-out');
    expect(spatialSession(s).scale).toBeGreaterThan(0);
  });

  it('fits all parts by depth too, or only the selected one', () => {
    const s = editor([part('near', 100, 500), part('far', 900, -700)], 'far');
    spatialViewAction(s, 'zoom-reset');
    expect(spatialSession(s).target).toEqual([500, 300, -100]);
    const all = spatialSession(s).scale;
    expect(all).toBeCloseTo(200 / (Math.hypot(400, 600) + 70));
    spatialViewAction(s, 'fit-selection');
    expect(spatialSession(s).target).toEqual([900, 300, -700]);
    expect(spatialSession(s).scale).toBeGreaterThan(all);
  });

  it('turns back to the default angle and leaves the tools to the editor', () => {
    const s = editor([]);
    Object.assign(spatialSession(s), { yaw: 2, pitch: 1, view: 'top' });
    expect(spatialViewAction(s, 'orbit')).toBe(true);
    expect(spatialSession(s)).toMatchObject({ view: 'perspective', yaw: DEFAULT_SPATIAL_VIEW.yaw });
    expect(spatialViewAction(s, 'select')).toBe(false);
  });

  it('gives the compass the direction of the camera', () => {
    expect(compassView({ view: 'top', yaw: 1, pitch: 1 })).toMatchObject({ yaw: 0, pitch: -Math.PI / 2 });
    expect(compassView({ view: 'perspective', yaw: 0.5, pitch: 0.4 })).toMatchObject({ yaw: -0.5, pitch: -0.4 });
  });
});
