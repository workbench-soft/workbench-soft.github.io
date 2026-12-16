import { beforeAll, describe, expect, it } from 'vitest';
import { hasState } from '../machine-part-state.ts';
import { bodies, type Body, type Part } from '../machine.ts';
import { loadRapier, rapier } from './rapier-load.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { rapierCast, spatialPose } from './spatial-light.ts';
import { traceSpatialLight } from './spatial-light-trace.ts';
import { traceSpatialScene } from './spatial-light-scene.ts';
import { restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const at = (id: string, kind: Part['kind'], x: number, y: number, a = 0): Part => ({ id, kind, x, y, z: 0, a });
const always = () => true;

function run(parts: Part[], ticks: number): Body[] {
  const live = bodies({ space: 'spatial', parts, links: [] });
  for (let i = 0; i < ticks; i++) stepSpatial(live);
  return live;
}

function trace(live: Body[]) {
  const { world, colliders, entries } = spatialSimulation(live);
  const cast = rapierCast(rapier(), world, colliders, new Map(entries.map((e) => [e.model.id, e.body])));
  return traceSpatialLight(live.map(spatialPose), cast, always);
}

describe('G10 light in the spatial world (#1637)', () => {
  const sun = [at('sun', 'sunWindow', 300, 60), at('lens', 'magnifier', 300, 160), at('fuse', 'fuse', 300, 280)];

  it('sets a fuse alight at the focus of the magnifier', () => {
    expect(hasState(run(sun, 120), 'fuse', 'lit')).toBe(true);
    expect(
      hasState(
        run(
          sun.filter((p) => p.id !== 'lens'),
          120,
        ),
        'fuse',
        'lit',
      ),
    ).toBe(false);
  });

  it('shows the view the same focused beam from a still scene', () => {
    expect(traceSpatialScene(sun, always)?.hits.get('fuse')?.focused).toBe(true);
    expect(traceSpatialScene(sun, () => false)).toBeUndefined();
  });

  it('turns the flashlight on for good when a ball lands on it', () => {
    const torch = at('torch', 'flashlight', 300, 300, -Math.PI / 2);
    const items = run([torch, at('ball', 'steel', 300, 150)], 120);
    expect(items.find((item) => item.id === 'torch')!.switchOn).toBe(true);
    expect(run([torch], 120)[0]!.switchOn).toBeFalsy();
  });

  it('rewinds a flashlight that was lit after the checkpoint', () => {
    const live = run([at('torch', 'flashlight', 100, 300), at('eye', 'lightSensor', 300, 300)], 2);
    const dark = takeSpatialSnapshot(live);
    live[0].switchOn = true;
    stepSpatial(live);
    expect(hasState(live, 'eye', 'on')).toBe(true);
    restoreSpatialSnapshot(live, dark);
    expect(live[0].switchOn).toBeUndefined();
    expect(hasState(live, 'eye', 'on')).toBe(false);
    stepSpatial(live);
    expect(hasState(live, 'eye', 'on')).toBe(false);
  });

  it('reflects a beam out of the plane from a mirror turned in depth', () => {
    const half = Math.PI / 8;
    const mirror = { ...at('mirror', 'mirror', 300, 200), q: [Math.sin(half), 0, 0, Math.cos(half)] as const };
    const live = run([at('sun', 'sunWindow', 300, 60), { ...mirror, q: [...mirror.q] }], 1);
    const bounced = trace(live).beams.slice(3);
    expect(bounced.length).toBe(3);
    for (const { from, to } of bounced) {
      expect(to.z - from.z).toBeLessThan(-1000);
      expect(Math.abs(to.y - from.y)).toBeLessThan(1);
    }
  });

  it('stops a beam at the first part along the ray', () => {
    const live = run([at('sun', 'sunWindow', 300, 60), at('block', 'steel', 300, 200)], 1);
    const { beams, hits } = trace(live);
    expect(hits.has('block')).toBe(true);
    expect(beams[1]!.to.y).toBeLessThan(200);
  });
});
