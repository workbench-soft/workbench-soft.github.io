import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import {
  projectHoverPoint,
  pointerOffset,
  offsetPoint,
  hasPointerOffset,
} from '../../public/paint/modules/axis-hover.js';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');

describe('Paint Shift hover cursor', () => {
  function setupHover() {
    const hover = html.slice(
      html.indexOf('      function hoverPoint('),
      html.indexOf('      function placeCloneIndicator('),
    );
    const direction = html.slice(
      html.indexOf('      function directionalPoint('),
      html.indexOf('      function incrementalDrag('),
    );
    return runInNewContext(
      `
      let gesture = null, shiftHeld = false, space = false, tool = 'brush';
      let clonePointer = { x: 20, y: 30 };
      const touches = new Set(), hoverLock = { axis: null }, image = { width: 200, height: 200 };
      const point = (p) => p;
      const snapDirection = (origin, p, angle) => {
        const dx = p.x - origin.x, dy = p.y - origin.y;
        const a = angle ?? Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4;
        const d = dx * Math.cos(a) + dy * Math.sin(a);
        return { x: origin.x + d * Math.cos(a), y: origin.y + d * Math.sin(a) };
      };
      ${direction}
      ${hover}
      ({ hoverPoint, hoverLock, setShift: (value) => { shiftHeld = value; },
        move: (x, y) => { clonePointer = { x, y }; }, setSpace: (value) => { space = value; } });
      `,
      { projectHoverPoint },
    );
  }

  it('anchors before a stroke and keeps the first chosen direction until release', () => {
    const api = setupHover();
    expect(api.hoverPoint()).toBeNull();
    api.setShift(true);
    expect(api.hoverPoint()).toEqual({ x: 20, y: 30 });
    api.move(50, 32);
    expect(api.hoverPoint().y).toBeCloseTo(30);
    api.move(60, 95);
    expect(api.hoverPoint().y).toBeCloseTo(30);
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
    expect(html).toContain('const p = hover ?? raw;');
    expect(html).toContain('axis: hover ? hoverLock.axis : null');
    expect(html).toContain('incrementalDrag(g) && !g.axis');
  });
});
