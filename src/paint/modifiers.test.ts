import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { pointerOffset } from '../../public/paint/modules/axis-hover.js';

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
    { pointerOffset },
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
