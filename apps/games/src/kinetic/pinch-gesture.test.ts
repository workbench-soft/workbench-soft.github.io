import { describe, expect, it } from 'vitest';
import { pinchView, TouchGesture } from './pinch-gesture.ts';

describe('two-finger camera gestures', () => {
  const view = { scale: 0.5, ox: 20, oy: -10 };
  const pair = { centre: { x: 100, y: 80 }, distance: 100, angle: 0 };
  it('keeps the original world point under the moving midpoint', () => {
    const next = pinchView(pair, { centre: { x: 140, y: 120 }, distance: 200, angle: 0 }, view);
    expect(next.scale).toBe(1);
    expect((140 - next.ox) / next.scale).toBe((100 - view.ox) / view.scale);
    expect((120 - next.oy) / next.scale).toBe((80 - view.oy) / view.scale);
  });
  it('clamps zoom and handles initially coincident fingers without a jump', () => {
    expect(pinchView(pair, { ...pair, distance: 100000 }, view).scale).toBe(3);
    expect(pinchView(pair, { ...pair, distance: 0 }, view).scale).toBe(0.15);
    expect(pinchView({ ...pair, distance: 0 }, { ...pair, distance: 100, angle: 0 }, view)).toEqual(view);
  });
  it('pinches smoothly from a fitted overview below the manual zoom floor', () => {
    const overview = { ...view, scale: 0.05 };
    expect(pinchView(pair, pair, overview)).toEqual(overview);
    expect(pinchView(pair, { ...pair, distance: 120 }, overview).scale).toBeCloseTo(0.06);
  });
  it('consumes placement until all fingers, including a third, leave', () => {
    const touch = new TouchGesture();
    touch.add(1, { x: 10, y: 20 }, view);
    touch.tap = { point: { x: 10, y: 20 }, mode: 'ball' };
    touch.add(2, { x: 100, y: 20 }, view);
    expect(touch.tap).toBeUndefined();
    touch.add(3, { x: 150, y: 20 }, view);
    touch.end(1);
    touch.end(2);
    expect(touch.consumed).toBe(true);
    touch.add(4, { x: 160, y: 20 }, view);
    expect(touch.consumed).toBe(true);
    touch.end(3);
    touch.end(4);
    expect(touch.consumed).toBe(false);
    expect(touch.points.size).toBe(0);
  });
  it('does not turn a swiped placement tap into an edit', () => {
    const touch = new TouchGesture();
    touch.add(1, { x: 0, y: 0 }, view);
    touch.tap = { point: { x: 0, y: 0 }, mode: 'ball' };
    touch.move(1, { x: 13, y: 0 });
    expect(touch.tap).toBeUndefined();
    touch.clear();
    expect(touch.move(1, { x: 30, y: 0 })).toBeUndefined();
  });
  it('continues the surviving pair after a third finger lifts', () => {
    const touch = new TouchGesture();
    touch.add(1, { x: 0, y: 0 }, view);
    touch.add(2, { x: 100, y: 0 }, view);
    touch.add(3, { x: 200, y: 0 }, view);
    touch.end(3, view);
    expect(touch.move(2, { x: 200, y: 0 })?.scale).toBe(1);
    expect(touch.consumed).toBe(true);
  });
});
