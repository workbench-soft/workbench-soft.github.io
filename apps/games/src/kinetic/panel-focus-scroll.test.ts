import { describe, expect, it } from 'vitest';
import { panelFocusScroll } from './panel-focus-scroll.ts';

const bounds = (top: number, height: number) => ({ top, bottom: top + height });
const shifted = (target: ReturnType<typeof bounds>, delta: number) => ({
  top: target.top - delta,
  bottom: target.bottom - delta,
});

describe('Focused controls inside short panel viewports', () => {
  it('keeps an initially fitting 50px control visible inside a 56px panel after repeated reveals', () => {
    const target = bounds(100, 50),
      viewport = bounds(100, 56);
    const next = panelFocusScroll(target, viewport, 100, 500);
    const revealed = shifted(target, next - 100);
    expect(next).toBe(97);
    expect(revealed).toEqual(bounds(103, 50));
    expect(panelFocusScroll(revealed, viewport, next, 500)).toBe(next);
  });
  it('uses the entire viewport when its height exactly matches the control', () => {
    expect(panelFocusScroll(bounds(100, 50), bounds(100, 50), 100, 500)).toBe(100);
  });
  it('retains 8px focus clearance wherever both margins fit', () => {
    const viewport = bounds(100, 100);
    expect(panelFocusScroll(bounds(95, 44), viewport, 100, 500)).toBe(87);
    expect(panelFocusScroll(bounds(180, 44), viewport, 100, 500)).toBe(132);
    expect(panelFocusScroll(bounds(120, 44), viewport, 100, 500)).toBe(100);
  });
  it('preserves an already visible restored target and reveals it if clipped', () => {
    const viewport = bounds(100, 100);
    expect(panelFocusScroll(bounds(156, 44), viewport, 538, 700, 0)).toBe(538);
    expect(panelFocusScroll(bounds(159, 44), viewport, 538, 700, 0)).toBe(541);
  });
  it('preserves fractional geometry without a second adjustment', () => {
    const target = bounds(93.89453125, 50),
      viewport = bounds(93.89453125, 56.25);
    const next = panelFocusScroll(target, viewport, 100, 500);
    expect(next).toBe(96.875);
    expect(panelFocusScroll(shifted(target, next - 100), viewport, next, 500)).toBe(next);
  });
  it.each([80, 100, 150])('aligns the leading edge of an oversized control starting at %s', (top) => {
    const target = bounds(top, 80),
      viewport = bounds(100, 56);
    const next = panelFocusScroll(target, viewport, 250, 1000);
    const revealed = shifted(target, next - 250);
    expect(revealed.top).toBe(100);
    expect(panelFocusScroll(revealed, viewport, next, 1000)).toBe(next);
  });
  it('clamps at both scroll limits and handles panels with no scroll range', () => {
    const viewport = bounds(100, 100);
    expect(panelFocusScroll(bounds(95, 44), viewport, 5, 200)).toBe(0);
    expect(panelFocusScroll(bounds(180, 44), viewport, 195, 200)).toBe(200);
    expect(panelFocusScroll(bounds(180, 44), viewport, 0, -20)).toBe(0);
  });
  it('keeps every fitting target fully visible and stable across panel sizes and initial offsets', () => {
    for (const height of [44, 50, 56, 66, 100, 150])
      for (const panelHeight of [44, 50, 56, 58, 64, 66, 100, 128])
        for (const offset of [-20, 0, 1, 8, 45, 80]) {
          const target = bounds(100 + offset, height),
            viewport = bounds(100, panelHeight);
          const next = panelFocusScroll(target, viewport, 250, 1000);
          const revealed = shifted(target, next - 250);
          expect(revealed.top).toBeGreaterThanOrEqual(viewport.top);
          expect(revealed.bottom).toBeLessThanOrEqual(Math.max(viewport.bottom, viewport.top + height));
          expect(panelFocusScroll(revealed, viewport, next, 1000)).toBe(next);
        }
  });
});
