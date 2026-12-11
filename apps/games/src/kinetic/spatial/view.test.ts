import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { axisTriad, floorMarks, markSpacing } from './axes.ts';
import { cutOpacity, CUT_OPACITY, dropLine, hiddenByCut, occluders } from './depth-cues.ts';
import { twoFingerOrbit } from './touch.ts';
import { DRAG_AXES, IDENTITY } from './types.ts';
import { decodeSpatialView, DEFAULT_SPATIAL_VIEW, encodeSpatialView, PITCH_LIMIT } from './view-store.ts';
import { aimCamera, makeCamera } from './views.ts';

const frame = { width: 800, height: 600, scale: 1, target: [0, 0, 0] as const, yaw: 0, pitch: 0 };
const solid = (id: string, center: [number, number, number]) => ({
  id,
  center,
  half: [10, 10, 10] as const,
  q: IDENTITY,
});

const triad = (view: 'front' | 'top' | 'side') => {
  const camera = makeCamera(view);
  aimCamera(camera, { ...frame, view });
  return Object.fromEntries(
    axisTriad(camera, 1).map((arm) => [arm.axis, [arm.dx, arm.dy].map((v) => Math.round(v) || 0)]),
  );
};

describe('spatial views', () => {
  it('aims each projection along its axis and drags in its own plane', () => {
    expect(triad('front')).toEqual({ x: [1, 0], y: [0, 1], z: [0, 0] });
    expect(triad('top')).toEqual({ x: [1, 0], y: [0, 0], z: [0, 1] });
    expect(triad('side')).toEqual({ x: [0, 0], y: [0, 1], z: [-1, 0] });
    expect(DRAG_AXES.side).toEqual(['z', 'y']);
  });

  it('uses a perspective camera that keeps the target centred', () => {
    const camera = makeCamera('perspective');
    expect(camera).toBeInstanceOf(PerspectiveCamera);
    aimCamera(camera, { ...frame, view: 'perspective', yaw: 0.5, pitch: 0.4, target: [100, -50, 20] });
    const centre = camera.position.clone().add(camera.getWorldDirection(camera.position.clone()).multiplyScalar(10));
    expect(centre.distanceTo(camera.position)).toBeCloseTo(10, 6);
  });

  it('stores the view per device and falls back on a broken record', () => {
    const saved = { ...DEFAULT_SPATIAL_VIEW, view: 'side' as const, cut: 0.4 };
    expect(decodeSpatialView(encodeSpatialView(saved))).toEqual(saved);
    expect(decodeSpatialView('{"schemaVersion":1,"view":"diagonal"}')).toEqual(DEFAULT_SPATIAL_VIEW);
    expect(decodeSpatialView('not json')).toEqual(DEFAULT_SPATIAL_VIEW);
  });

  it('orbits and zooms with two fingers, clamped short of straight down', () => {
    const before = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
    ] as const;
    const after = [
      { x: 10, y: 1000 },
      { x: 210, y: 1000 },
    ] as const;
    const next = twoFingerOrbit({ yaw: 0, pitch: 0, scale: 1 }, before, after);
    expect(next.pitch).toBe(PITCH_LIMIT);
    expect(next.scale).toBe(2);
    expect(next.yaw).toBeCloseTo(-0.36, 6);
  });
});

describe('spatial depth cues', () => {
  it('drops a line and a shadow from the lowest point to the floor', () => {
    const cue = dropLine(solid('ball', [30, 50, -40]), 200);
    expect(cue).toMatchObject({ from: [30, 60, -40], to: [30, 200, -40], lift: 140 });
    expect(cue.shadow).toEqual({ center: [30, 200, -40], radius: 10 });
  });

  it('finds bodies between the camera and the selected part', () => {
    const solids = [solid('wall', [0, 0, 100]), solid('aside', [80, 0, 100]), solid('behind', [0, 0, -100])];
    expect(occluders([0, 0, 500], [0, 0, 0], solids, new Set())).toEqual(['wall']);
    expect(occluders([0, 0, 500], [0, 0, 0], solids, new Set(['wall']))).toEqual([]);
  });

  it('fades the cut quickly, or at once with reduced motion', () => {
    expect(cutOpacity(0, false)).toBe(1);
    expect(cutOpacity(1000, false)).toBe(CUT_OPACITY);
    expect(cutOpacity(0, true)).toBe(CUT_OPACITY);
  });

  it('hides solids on the eye side of the depth cut in a projection', () => {
    const range = { near: 200, far: -200 };
    expect(hiddenByCut(solid('near', [0, 0, 150]), 'front', 0.5, range)).toBe(true);
    expect(hiddenByCut(solid('far', [0, 0, -150]), 'front', 0.5, range)).toBe(false);
    expect(hiddenByCut(solid('near', [0, 0, 150]), 'perspective', 0.5, range)).toBe(false);
  });

  it('labels the floor grid at a spacing that fits the zoom', () => {
    expect(markSpacing(1)).toBe(100);
    expect(markSpacing(0.1)).toBe(1000);
    expect(floorMarks(-250, 250, 100)).toEqual([-200, -100, 0, 100, 200]);
  });
});
