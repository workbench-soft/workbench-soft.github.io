import { Ray, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { Part } from '../../shared/machine.ts';
import type { EditorState } from '../state.ts';
import { placementRefusal } from './commit.ts';
import { liftedPart, movedPart, turnedPart } from './drag.ts';
import { pickPart } from './pick.ts';
import { toAngles } from './rotation.ts';
import { spatialSession } from './session.ts';
import { sceneSolids } from './solids.ts';
import type { SpatialView } from './types.ts';

const ramp: Part = { id: 'ramp', kind: 'ramp', x: 300, y: 500, z: 40, q: [0, 0, 0, 1], a: 0 };
const ball: Part = { id: 'ball', kind: 'ball', x: 600, y: 500, z: -200, a: 0 };

function state(view: SpatialView, parts: Part[] = [ramp, ball]): EditorState {
  const s = {
    gridStep: 10,
    level: -999,
    design: { parts, links: [] },
    current: new Map(parts.map((part) => [part.id, part])),
  } as unknown as EditorState;
  spatialSession(s).view = view;
  return s;
}
const ray = (from: [number, number, number], to: [number, number, number]) =>
  new Ray(new Vector3(...from), new Vector3(...to).sub(new Vector3(...from)).normalize());

describe('spatial move drag', () => {
  it('slides in x and y in the front view and keeps depth', () => {
    const drag = { mode: 'move' as const, pointer: 1, base: ramp, grab: [0, 0, 0] as const, moved: false };
    const moved = movedPart(state('front'), drag, ray([352, 431, 900], [352, 431, 0]));
    expect(moved).toMatchObject({ x: 350, y: 430, z: 40 });
  });

  it('does not snap a frozen depth coordinate that is off the grid', () => {
    const base = { ...ramp, z: 43 };
    const drag = { mode: 'move' as const, pointer: 1, base, grab: [0, 0, 0] as const, moved: false };
    const moved = movedPart(state('front'), drag, ray([352, 431, 900], [352, 431, 0]));
    expect(moved).toMatchObject({ x: 350, y: 430, z: 43 });
  });

  it('slides in x and z in the top view and keeps height', () => {
    const drag = { mode: 'move' as const, pointer: 1, base: ramp, grab: [0, 0, 0] as const, moved: false };
    const moved = movedPart(state('top'), drag, ray([412, -900, -118], [412, 0, -118]));
    expect(moved).toMatchObject({ x: 410, y: 500, z: -120 });
  });
});

describe('spatial height and turn', () => {
  it('moves the part down when the pointer moves down, on the grid', () => {
    const s = state('perspective');
    const drag = { mode: 'height' as const, pointer: 1, base: ramp, y: 100, moved: false };
    expect(liftedPart(s, drag, 100 + 40 * spatialSession(s).scale).y).toBe(540);
  });

  it('turns about the chosen axis in 15 degree steps', () => {
    const drag = { mode: 'turn' as const, pointer: 1, base: ramp, axis: 'y' as const, angle: 0, moved: false };
    const turned = turnedPart(drag, { x: 0, y: 0 }, { clientX: 10, clientY: 6, altKey: false });
    expect(toAngles(turned.q!).yaw).toBe(30);
    expect(turned.a).toBe(0);
  });
});

describe('spatial picking and refusal', () => {
  it('picks the part the ray meets first', () => {
    expect(pickPart(state('front'), ray([300, 500, 900], [300, 500, 0]))).toBe('ramp');
    expect(pickPart(state('front'), ray([600, 500, 900], [600, 500, 0]))).toBe('ball');
    expect(pickPart(state('front'), ray([900, 100, 900], [900, 100, 0]))).toBeNull();
  });

  it('refuses a part that sinks into another one and allows depth to separate them', () => {
    const s = state('perspective');
    expect(placementRefusal(s, { ...ball, x: 300, y: 500, z: 40 })).toEqual({ reason: 'part', id: 'ramp' });
    expect(placementRefusal(s, { ...ball, x: 300, y: 500, z: 400 })).toBeNull();
    expect(placementRefusal(s, { ...ball, z: 5000 })).toEqual({ reason: 'bounds' });
  });

  it('leaves the moving part out of the bodies it can hit', () => {
    expect(sceneSolids(state('front'), 'ramp').map(({ id }) => id)).toEqual(['ball']);
  });
});
