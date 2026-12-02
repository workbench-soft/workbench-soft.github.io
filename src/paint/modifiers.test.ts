import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const helpers = html.slice(html.indexOf('      function directionalPoint('), html.indexOf('      function move('));
const keyboard = html.slice(
  html.indexOf('      function refreshDragModifiers('),
  html.indexOf("      document.addEventListener('keydown'"),
);

function setup(kind: string) {
  return runInNewContext(
    `
    let gesture = { kind: '${kind}', start: { x: 0, y: 0 }, last: { x: 10, y: 20 }, pointerId: 1 };
    let refreshes = 0, moves = 0;
    const refreshCloneIndicators = () => { refreshes++; };
    const point = (e) => ({ x: e.clientX, y: e.clientY });
    const move = () => { moves++; };
    const snapDirection = (origin, point, angle) => {
      const dx = point.x - origin.x, dy = point.y - origin.y;
      const a = angle ?? Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4;
      const distance = dx * Math.cos(a) + dy * Math.sin(a);
      return { x: origin.x + distance * Math.cos(a), y: origin.y + distance * Math.sin(a) };
    };
    ${helpers}
    ${keyboard}
    const event = { clientX: 10, clientY: 20, pointerId: 1, shiftKey: false };
    initializeDragModifiers(event);
    ({ gesture, refreshDragModifiers, directionalPoint, counts: () => ({ refreshes, moves }) });
    `,
  );
}

describe('Paint modifier gestures', () => {
  it.each(['brush', 'pencil', 'eraser', 'clone', 'lasso', 'pan'])(
    'locks and displays %s immediately without drawing another segment',
    (kind) => {
      const api = setup(kind);
      const g = api.gesture;
      api.refreshDragModifiers({ key: 'Shift', shiftKey: true });
      expect(g.constrained).toBe(true);
      expect(g.axis).toEqual({ origin: { x: 10, y: 20 }, angle: null });
      expect(api.counts()).toEqual({ refreshes: 2, moves: 0 });
      const first = api.directionalPoint(g, { x: 40, y: 22 }, true, g.last);
      expect(first.y).toBeCloseTo(20);
      const second = api.directionalPoint(g, { x: 45, y: 70 }, true, g.last);
      expect(second.y).toBeCloseTo(20);
      api.refreshDragModifiers({ key: 'Shift', shiftKey: false });
      expect(g.axis).toBeNull();
      expect(g.constrained).toBe(false);
      expect(api.counts()).toEqual({ refreshes: 3, moves: 0 });
    },
  );

  it.each(['rect', 'ellipse', 'rectSelect', 'ellipseSelect', 'line', 'arrow', 'transform', 'resize'])(
    'recomputes the %s preview on both modifier transitions',
    (kind) => {
      const api = setup(kind);
      api.refreshDragModifiers({ key: 'Shift', shiftKey: true });
      api.refreshDragModifiers({ key: 'Shift', shiftKey: true, repeat: true });
      api.refreshDragModifiers({ key: 'Shift', shiftKey: false });
      expect(api.counts().moves).toBe(2);
    },
  );
});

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
    return runInNewContext(`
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
    `);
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

  it('passes the hover axis and projected start into the gesture rather than resetting it', () => {
    const api = setup('brush');
    const g = api.gesture;
    api.refreshDragModifiers({ key: 'Shift', shiftKey: true });
    api.directionalPoint(g, { x: 40, y: 21 }, true, g.last);
    expect(g.axis.angle).toBeCloseTo(0);
    expect(html).toContain('const p = hover ?? raw;');
    expect(html).toContain('axis: hover ? hoverLock.axis : null');
    expect(html).toContain('incrementalDrag(g) && !g.axis');
  });
});
