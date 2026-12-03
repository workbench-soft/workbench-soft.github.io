import { readFileSync } from 'node:fs';
import { snapDirection } from '@workbench-soft/drawing-core';
import { directionalPoint } from '../../public/paint/modules/gesture-modifiers.js';
import { describe, expect, it } from 'vitest';
import {
  projectHoverPoint,
  pointerOffset,
  offsetPoint,
  hasPointerOffset,
} from '../../public/paint/modules/axis-hover.js';

const engine = readFileSync(new URL('../../public/paint/editor-engine.js', import.meta.url), 'utf8');

type Point = { x: number; y: number };
type AxisLock = { axis: { origin: Point; angle: number | null } | null };

describe('Paint Shift hover cursor', () => {
  function setupHover() {
    const hoverLock: AxisLock = { axis: null };
    let shift = false;
    let space = false;
    let raw = { x: 20, y: 30 };
    return {
      hoverLock,
      setShift: (value: boolean) => {
        shift = value;
      },
      setSpace: (value: boolean) => {
        space = value;
      },
      move: (x: number, y: number) => {
        raw = { x, y };
      },
      hoverPoint: () =>
        projectHoverPoint(
          hoverLock,
          shift && !space ? raw : null,
          200,
          200,
          (g: AxisLock, p: Point, held: boolean, origin: Point) => directionalPoint(g, p, held, origin, snapDirection),
        ),
    };
  }

  it('anchors before a stroke and keeps the first chosen direction until release', () => {
    const api = setupHover();
    expect(api.hoverPoint()).toBeNull();
    api.setShift(true);
    expect(api.hoverPoint()).toEqual({ x: 20, y: 30 });
    api.move(50, 32);
    expect(api.hoverPoint()?.y).toBeCloseTo(30);
    api.move(60, 95);
    expect(api.hoverPoint()?.y).toBeCloseTo(30);
    api.setShift(false);
    expect(api.hoverPoint()).toBeNull();
    api.setShift(true);
    expect(api.hoverPoint()).toEqual({ x: 60, y: 95 });
  });

  it('clears the hover axis when leaving the image or switching to temporary pan', () => {
    const api = setupHover();
    api.setShift(true);
    api.hoverPoint();
    api.move(220, 30);
    expect(api.hoverPoint()).toBeNull();
    expect(api.hoverLock.axis).toBeNull();
    api.move(50, 50);
    expect(api.hoverPoint()).toEqual({ x: 50, y: 50 });
    api.setSpace(true);
    expect(api.hoverPoint()).toBeNull();
    expect(api.hoverLock.axis).toBeNull();
  });

  it('keeps a projected diagonal cursor within the canvas at its edge', () => {
    const api = setupHover();
    api.move(180, 30);
    api.setShift(true);
    api.hoverPoint();
    api.move(190, 40);
    api.hoverPoint();
    api.move(190, 180);
    const p = api.hoverPoint();
    if (!p) throw Error('Expected a projected point.');
    expect(p.x).toBeLessThan(200);
    expect(p.y - 30).toBeCloseTo(p.x - 180);
  });

  it('keeps the logical cursor continuous when Shift is released mid-stroke', () => {
    const logical = { x: 45, y: 20 };
    const offset = pointerOffset(logical, { x: 45, y: 70 });
    expect(hasPointerOffset(offset)).toBe(true);
    expect(offsetPoint({ x: 45, y: 70 }, offset)).toEqual(logical);
    expect(offsetPoint({ x: 50, y: 75 }, offset)).toEqual({ x: 50, y: 25 });
    expect(hasPointerOffset(pointerOffset(logical, logical))).toBe(false);
  });

  it('passes the hover axis and projected start into the gesture', () => {
    expect(engine).toContain('const p = hover ?? raw;');
    expect(engine).toContain('axis: hover ? hoverLock.axis : null');
    expect(engine).toContain('initializeGestureModifiers(gesture, e, point, refreshCloneIndicators)');
  });
});
