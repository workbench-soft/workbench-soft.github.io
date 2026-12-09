import { describe, expect, it } from 'vitest';
import { OrthographicCamera, Vector3 } from 'three';
import { fitCamera, resizeCamera, sceneBounds } from './viewport-fit.ts';
import { configureCamera } from './gpu-camera.ts';
import { unproject } from './camera.ts';
import type { Part } from '../shared/machine.ts';

describe('Scene and selection framing', () => {
  it('fits the full rotated part instead of its center or unrotated width', () => {
    const part: Part = { id: 'beam', kind: 'beam', x: 100, y: 200, a: Math.PI / 2 };
    const bounds = sceneBounds([part]);
    expect(bounds.left).toBeCloseTo(92);
    expect(bounds.right).toBeCloseTo(108);
    expect(bounds.top).toBeCloseTo(125);
    expect(bounds.bottom).toBeCloseTo(275);
    const view = fitCamera(bounds, 360, 240);
    expect(view.scale).toBeCloseTo(1.2);
    expect(100 * view.scale + view.ox).toBeCloseTo(180);
    expect(125 * view.scale + view.oy).toBeCloseTo(30);
    expect(275 * view.scale + view.oy).toBeCloseTo(210);
  });

  it('includes distant goal labels and uses the workshop context only for an empty scene', () => {
    const part: Part = { id: 'ball', kind: 'ball', x: -400, y: -100, a: 0 };
    const bounds = sceneBounds([part], [{ x: 1200, y: 700 }]);
    expect(bounds).toEqual({ left: -422, top: -122, right: 1250, bottom: 734 });
    expect(sceneBounds([])).toEqual({ left: 0, top: 0, right: 960, bottom: 620 });
    expect(sceneBounds([part]).right).toBe(-378);
  });

  it('fits projected rotated corners in the same camera used by the 3D renderer', () => {
    const part: Part = { id: 'beam', kind: 'beam', x: -250, y: 750, a: Math.PI / 4 };
    const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 30000);
    for (const yaw of [-1.1, 0, 1.1]) {
      const orbit = { yaw, pitch: -0.9 };
      const view = { ...fitCamera(sceneBounds([part], [], orbit), 360, 240), width: 360, height: 240, ...orbit };
      configureCamera(camera, view);
      for (const dx of [-75, 75]) {
        for (const dy of [-8, 8]) {
          const x = part.x + (dx - dy) / Math.sqrt(2);
          const y = part.y + (dx + dy) / Math.sqrt(2);
          const point = new Vector3(x, -y, 0).project(camera);
          const sx = ((point.x + 1) * view.width) / 2;
          const sy = ((1 - point.y) * view.height) / 2;
          expect(sx).toBeGreaterThanOrEqual(29.99);
          expect(sx).toBeLessThanOrEqual(330.01);
          expect(sy).toBeGreaterThanOrEqual(29.99);
          expect(sy).toBeLessThanOrEqual(210.01);
        }
      }
    }
  });

  it.each([undefined, { yaw: 0.8, pitch: 0.7 }])('fits parts at opposite world edges with orbit %j', (orbit) => {
    const parts: Part[] = [
      { id: 'left', kind: 'ball', x: -8192, y: -8192, a: 0 },
      { id: 'right', kind: 'ball', x: 8192, y: 8192, a: 0 },
    ];
    const bounds = sceneBounds(parts, [], orbit);
    const view = fitCamera(bounds, 360, 240);
    expect(view.scale).toBeLessThan(0.15);
    expect(view.limited).toBe(false);
    expect(bounds.left * view.scale + view.ox).toBeGreaterThanOrEqual(29.99);
    expect(bounds.right * view.scale + view.ox).toBeLessThanOrEqual(330.01);
    expect(bounds.top * view.scale + view.oy).toBeGreaterThanOrEqual(29.99);
    expect(bounds.bottom * view.scale + view.oy).toBeLessThanOrEqual(210.01);
  });

  it('caps magnification for small scenes and reset views', () => {
    expect(fitCamera({ left: 0, right: 1, top: 0, bottom: 1 }, 1920, 1080).scale).toBe(3);
    expect(fitCamera(sceneBounds([]), 1920, 1080, 1).scale).toBe(1);
  });

  it('preserves the world point under the center when panels or orientation change the viewport', () => {
    const view = { width: 1280, height: 800, ox: -200, oy: 140, scale: 0.8 };
    const before = { x: (view.width / 2 - view.ox) / view.scale, y: (view.height / 2 - view.oy) / view.scale };
    for (const [width, height] of [
      [360, 640],
      [844, 390],
      [1280, 800],
    ]) {
      const next = resizeCamera(view, width, height);
      const after = { x: (width / 2 - next.ox) / view.scale, y: (height / 2 - next.oy) / view.scale };
      expect(after).toEqual(before);
      expect(unproject(after.x - 480, after.y - 310, 0.7, 0.4)).toEqual(
        unproject(before.x - 480, before.y - 310, 0.7, 0.4),
      );
    }
  });
});
