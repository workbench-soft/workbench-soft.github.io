import { describe, expect, it } from 'vitest';
import { panelResizeKey, panelSwipeCloses } from './panel-gestures.ts';
import { toggleMobilePanel } from './panel-model.ts';

describe('Panel keyboard and sheet gestures', () => {
  const limits = { min: 180, max: 360 };
  it('moves each resize edge in the key direction with a larger Shift increment', () => {
    expect(panelResizeKey('library', 'ArrowRight', 240, limits)).toBe(250);
    expect(panelResizeKey('library', 'ArrowLeft', 240, limits)).toBe(230);
    expect(panelResizeKey('inspector', 'ArrowRight', 240, limits)).toBe(230);
    expect(panelResizeKey('inspector', 'ArrowLeft', 240, limits, true)).toBe(280);
    expect(panelResizeKey('library', 'ArrowRight', 240, limits, true)).toBe(280);
  });

  it('honours limits and Home/End while leaving unrelated keys untouched', () => {
    expect(panelResizeKey('library', 'ArrowRight', 355, limits)).toBe(360);
    expect(panelResizeKey('inspector', 'ArrowRight', 185, limits)).toBe(180);
    expect(panelResizeKey('library', 'Home', 300, limits)).toBe(180);
    expect(panelResizeKey('inspector', 'End', 200, limits)).toBe(360);
    expect(panelResizeKey('library', 'ArrowLeft', NaN, limits)).toBe(180);
    for (const key of ['Tab', 'Escape', 'ArrowDown', 'Enter'])
      expect(panelResizeKey('library', key, 240, limits)).toBeNull();
  });

  it('requires a downward swipe of at least 60 px with dominant vertical movement', () => {
    const start = { x: 100, y: 200 };
    expect(panelSwipeCloses(start, { x: 120, y: 260 })).toBe(true);
    for (const end of [
      { x: 100, y: 259 },
      { x: 100, y: 100 },
      { x: 200, y: 270 },
      { x: 160, y: 260 },
      { x: NaN, y: 300 },
      { x: 100, y: Infinity },
    ])
      expect(panelSwipeCloses(start, end)).toBe(false);
  });

  it('opens at most one mobile panel and closes an already open panel', () => {
    expect(toggleMobilePanel(null, 'library')).toBe('library');
    expect(toggleMobilePanel('library', 'inspector')).toBe('inspector');
    expect(toggleMobilePanel('inspector', 'inspector')).toBeNull();
  });
});
