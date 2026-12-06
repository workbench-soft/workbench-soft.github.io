import { describe, expect, it } from 'vitest';
import { marqueeBounds, marqueeSelection } from './marquee-geometry.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

const view = { ox: 0, oy: 0, scale: 1, width: 960, height: 620 };

describe('Projected box selection', () => {
  it('normalizes reverse drags and selects intersecting unlocked bounds, not only centers', () => {
    const parts = [
      part('edge', 'gearSmall', 100, 100),
      part('far', 'gearSmall', 300, 100),
      part('challenge-fixed', 'gearSmall', 100, 100),
    ];
    const box = marqueeBounds({ x: 80, y: 110 }, { x: 75, y: 90 });
    expect(box).toEqual({ left: 75, right: 80, top: 90, bottom: 110 });
    expect(marqueeSelection(parts, box, view)).toEqual(['edge']);
  });

  it('uses the projected view, including rotation and camera scale/offset', () => {
    const parts = [part('center', 'beam', 480, 310, Math.PI / 3), part('far', 'gearSmall', 900, 500)];
    const camera = { ...view, ox: 20, oy: 30, scale: 0.5, orbit: { yaw: 0.8, pitch: 0.6 } };
    expect(marqueeSelection(parts, { left: 255, right: 265, top: 180, bottom: 190 }, camera)).toEqual(['center']);
  });

  it('clips pointer capture beyond the canvas so invisible parts are not selected', () => {
    const parts = [part('hidden', 'gearSmall', -100, 100), part('visible', 'gearSmall', 100, 100)];
    expect(marqueeSelection(parts, { left: -200, right: 200, top: 50, bottom: 150 }, view)).toEqual(['visible']);
    expect(marqueeSelection(parts, { left: -200, right: -50, top: 50, bottom: 150 }, view)).toEqual([]);
  });
});
