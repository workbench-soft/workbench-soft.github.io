import { describe, expect, it } from 'vitest';
import { noOffscreen, offscreenCounts, sameOffscreen } from './offscreen-model.ts';
import { offscreenCopy } from './offscreen-copy.ts';
import { projectPoint } from './viewport-fit.ts';
import { setOffscreen, outsideCount } from './offscreen-state.ts';

const view = { width: 400, height: 300, scale: 1, ox: 0, oy: 0 };

describe('Off-screen scene indicator', () => {
  it('counts each point once and reports every edge it crosses', () => {
    const counts = offscreenCounts(
      [
        { x: 200, y: 150 },
        { x: -20, y: 150 },
        { x: 450, y: 150 },
        { x: 200, y: -5 },
        { x: -1, y: 400 },
      ],
      view,
    );
    expect(counts).toEqual({ left: 2, right: 1, top: 1, bottom: 1, total: 4 });
  });

  it('follows the camera scale and offset', () => {
    const zoomed = { ...view, scale: 2, ox: -200, oy: -150 };
    expect(offscreenCounts([{ x: 200, y: 150 }], zoomed).total).toBe(0);
    expect(offscreenCounts([{ x: 50, y: 150 }], zoomed)).toMatchObject({ left: 1, total: 1 });
  });

  it('uses the orbit projection in 3D', () => {
    const orbit = { yaw: 0.6, pitch: 0.4, roll: 0 };
    const point = { x: 900, y: 310 };
    const projected = projectPoint(point, orbit);
    expect(projected.x).not.toBeCloseTo(point.x);
    const edge = { ...view, height: 2000, oy: 1000 };
    expect(offscreenCounts([point], { ...edge, width: projected.x - 1 }, orbit)).toMatchObject({ right: 1, total: 1 });
    expect(offscreenCounts([point], { ...edge, width: projected.x + 1 }, orbit).total).toBe(0);
  });

  it('ignores an unsized canvas', () => {
    expect(offscreenCounts([{ x: -9, y: -9 }], { ...view, width: 0 })).toBe(noOffscreen);
  });

  it('reports a change only when the counts change', () => {
    const owner = {};
    expect(outsideCount(owner)).toBe(0);
    expect(setOffscreen(owner, { ...noOffscreen })).toBe(false);
    const one = { ...noOffscreen, left: 1, total: 1 };
    expect(setOffscreen(owner, one)).toBe(true);
    expect(setOffscreen(owner, { ...one })).toBe(false);
    expect(outsideCount(owner)).toBe(1);
    expect(sameOffscreen(one, { ...one, total: 2 })).toBe(false);
  });

  it.each([
    ['en', 1, '1 item outside the view'],
    ['en', 3, '3 items outside the view'],
    ['ru', 1, '1 объект за пределами вида'],
    ['ru', 3, '3 объекта за пределами вида'],
    ['ru', 5, '5 объектов за пределами вида'],
    ['de', 2, '2 Objekte außerhalb der Ansicht'],
    ['fr', 2, '2 éléments hors de la vue'],
    ['es', 1, '1 elemento fuera de la vista'],
    ['zh', 4, '视图外有 4 个对象'],
    ['ja', 4, '表示範囲の外に 4 個あります'],
    ['ko', 4, '보기 밖에 항목 4개'],
    ['no', 2, '2 elementer utenfor visningen'],
  ])('describes the count in %s', (locale, count, text) => {
    expect(offscreenCopy(locale).outside(count)).toBe(text);
    expect(offscreenCopy(locale).limit.length).toBeGreaterThan(5);
  });
});
