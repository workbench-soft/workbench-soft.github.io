import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTHORED_LEVELS, authoredId } from '../../shared/machine-authored-public.ts';
import { getLevel } from '../../shared/machine-levels.ts';
import { resolveTerrain } from '../../shared/machine-terrain-resolve.ts';
import { partName } from '../part-name.ts';
import { graphics } from '../reference-detail-test-context.ts';
import { toScreen } from './overlay-2d.ts';
import { paintSpatialTerrainLabels } from './terrain-labels.ts';
import { aimCamera, makeCamera } from './views.ts';

const size = { width: 1200, height: 900 };
const missionId = (title: string) => authoredId(AUTHORED_LEVELS.findIndex((level) => level.title === title));
const [gates, niches, plain] = ['Two-plane gates', 'Ceiling fan niche', 'Hill tunnel'].map(missionId);
function camera(target: [number, number, number] = [480, 350, 0]) {
  const result = makeCamera('front');
  aimCamera(result, { ...size, view: 'front', target, scale: 1, yaw: 0, pitch: 0 });
  return result;
}
function painted(level: number, eye = camera()) {
  const { g, fake } = graphics();
  paintSpatialTerrainLabels({ g, level, ...size }, eye);
  expect(fake.strokeText.mock.calls).toEqual(fake.fillText.mock.calls);
  return fake.fillText.mock.calls;
}

describe('W17 CH03 labels of a 3D mission', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('writes each gate number in the middle of its gate', () => {
    const zones = resolveTerrain(getLevel(gates)!).zones.filter((zone) => zone.kind === 'gate');
    const at = zones.map(({ x, y, z }) => toScreen(camera(), [x, y, z ?? 0], size.width, size.height));
    expect(painted(gates)).toEqual([
      ['1', at[0].x, at[0].y],
      ['2', at[1].x, at[1].y],
    ]);
  });

  it('names what each niche takes, above the niche', () => {
    const [first, second] = resolveTerrain(getLevel(niches)!).sockets;
    const labels = painted(niches);
    expect(labels.map(([text]) => text)).toEqual([partName('fan'), partName('fan')]);
    for (const [index, { x, y, z }] of [first, second].entries()) {
      const p = toScreen(camera(), [x, y, z ?? 0], size.width, size.height);
      expect(labels[index][1]).toBeCloseTo(p.x);
      expect(labels[index][2]).toBeLessThan(p.y);
    }
  });

  it('writes nothing off the screen or in a mission without gates and niches', () => {
    expect(painted(gates, camera([5000, 350, 0]))).toEqual([]);
    expect(painted(plain)).toEqual([]);
    expect(painted(-1)).toEqual([]);
  });

  it('uses the system colours when the person forces them', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { g, labels } = graphics();
    paintSpatialTerrainLabels({ g, level: gates, ...size }, camera());
    expect(labels.slice(0, 2)).toEqual([
      ['1', 'canvas'],
      ['1', 'canvastext'],
    ]);
  });
});
