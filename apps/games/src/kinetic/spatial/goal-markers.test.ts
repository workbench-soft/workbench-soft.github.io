import { describe, expect, it } from 'vitest';
import type { Goal } from '../../shared/machine-level-types.ts';
import { graphics } from '../reference-detail-test-context.ts';
import { goalCaption } from '../goal-overlay.ts';
import { aimCamera, makeCamera } from './views.ts';
import { goalAnchor, paintGoalMarker } from './goal-markers.ts';
import type { SpatialView } from './types.ts';

const size = { width: 800, height: 600 };
const goal: Goal = { kind: 'hole', id: 'ball', x: 20, y: 30, z: 100 };
function camera(view: SpatialView) {
  const result = makeCamera(view);
  aimCamera(result, { ...size, view, target: [0, 0, 0], scale: 1, yaw: 0, pitch: 0 });
  return result;
}

describe('Spatial objective markers', () => {
  it('projects depth rather than flattening distinct goals onto the same point', () => {
    const top = camera('top');
    const side = camera('side');
    const flat = { ...goal, z: 0 };
    expect(goalAnchor(top, goal, size)?.y).toBeCloseTo(400);
    expect(goalAnchor(top, flat, size)?.y).toBeCloseTo(300);
    expect(goalAnchor(side, goal, size)?.x).toBeCloseTo(300);
    expect(goalAnchor(side, flat, size)?.x).toBeCloseTo(400);
  });

  it('draws localized pending and completed labels with distinct non-colour shapes', () => {
    const a = graphics();
    const b = graphics();
    const view = camera('top');
    paintGoalMarker(a.g, view, size, goal, false, 'ru');
    paintGoalMarker(b.g, view, size, goal, true, 'ru');
    const [x, y, radius] = a.fake.arc.mock.calls[0]!;
    expect(x).toBeCloseTo(420);
    expect(y).toBeCloseTo(400);
    expect(radius).toBe(12);
    expect(a.fake.fillText.mock.calls[0]?.[0]).toBe(goalCaption(goal, false, 'ru'));
    expect(b.fake.fillText.mock.calls[0]?.[0]).toBe(goalCaption(goal, true, 'ru'));
    expect(a.fake.moveTo.mock.calls).toHaveLength(2);
    expect(b.fake.moveTo.mock.calls).toHaveLength(1);
    expect(a.fake.strokeText.mock.calls[0]?.[0]).toBe(a.fake.fillText.mock.calls[0]?.[0]);
    expect(b.fake.restore).toHaveBeenCalledTimes(1);
  });

  it('skips goals outside the view and behind the camera', () => {
    const { g, fake } = graphics();
    paintGoalMarker(g, camera('top'), size, { ...goal, x: 2000 }, false, 'en');
    paintGoalMarker(g, camera('perspective'), size, { ...goal, z: 2000 }, false, 'en');
    expect(fake.arc).not.toHaveBeenCalled();
    expect(fake.fillText).not.toHaveBeenCalled();
  });
});
