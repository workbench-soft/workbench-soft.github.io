import { beforeAll, describe, expect, it } from 'vitest';
import { ropeEndpoints } from '../machine-rope-rules.ts';
import { bodies, PARTS, type Body, type Kind, type Link, type Part } from '../machine.ts';
import { loadRapier } from './rapier-load.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { spatialSupport } from './spatial-catalog.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const at = (id: string, kind: Kind, x: number, y: number, z = 0): Part => ({ id, kind, x, y, z, a: 0 });
function run(parts: Part[], links: Link[] = [], ticks = 120): Map<string, Body> {
  const live = bodies({ space: 'spatial', parts, links });
  for (let i = 0; i < ticks; i++) stepSpatial(live, links);
  return new Map(live.map((item) => [item.id, item]));
}
const gap = (a: Body, b: Body) => Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0));

describe('spatial joints and links (S3D03)', () => {
  it('holds a seesaw on its axle inside its travel', () => {
    const spec = PARTS.seesaw;
    const limit = spec.pivotTravel?.max ?? spec.pivotLimit ?? 1.25;
    const out = run([at('s', 'seesaw', 400, 400), at('b', 'crate', 330, 330)], [], 180);
    const seesaw = out.get('s')!;
    expect(Math.hypot(seesaw.x - 400, seesaw.y - 400)).toBeLessThan(1);
    expect(Math.abs(seesaw.a)).toBeGreaterThan(0.05);
    expect(Math.abs(seesaw.a)).toBeLessThanOrEqual(limit + 0.05);
  });

  it('spins a motor rotor at its drive speed in place', () => {
    const rotor = run([at('m', 'gearDrive', 300, 300)]).get('m')!;
    expect(rotor.spin).toBeCloseTo(PARTS.gearDrive.drive!, 1);
    expect(Math.hypot(rotor.x - 300, rotor.y - 300)).toBeLessThan(0.5);
  });

  it('moves a slide along its own axis no further than its travel', () => {
    const slide = PARTS.linearPusher.slide!;
    const pusher = run([at('p', 'linearPusher', 300, 300)], [], 240).get('p')!;
    expect(pusher.x - 300).toBeGreaterThan(slide.travel * 0.9);
    expect(pusher.x - 300).toBeLessThanOrEqual(slide.travel + 1);
    expect(Math.abs(pusher.y - 300)).toBeLessThan(0.5);
  });

  it('keeps a welded load at its offset from the mount', () => {
    const links: Link[] = [{ id: 'w', from: 'm', to: 'c', length: 40, type: 'weld' }];
    const out = run([at('m', 'rigidMount', 300, 300), at('c', 'crate', 300, 336)], links);
    expect(out.get('c')!.y).toBeCloseTo(336, 0);
  });

  it('hangs a load on a rope no longer than the link', () => {
    const ball = at('b', 'ball', 340, 300);
    const anchor = (Object.keys(PARTS) as Kind[]).find(
      (kind) =>
        PARTS[kind].fixed &&
        spatialSupport(kind).state === 'ready' &&
        ropeEndpoints(at('a', kind, 300, 300), ball)?.[0].id === 'a',
    )!;
    const links: Link[] = [{ id: 'r', from: 'a', to: 'b', length: 120, type: 'rope' }];
    const out = run([at('a', anchor, 300, 300), ball], links, 240);
    expect(gap(out.get('a')!, out.get('b')!)).toBeLessThanOrEqual(121);
    expect(out.get('b')!.y).toBeGreaterThan(380);
  });

  it('settles a load on a spring near its rest length', () => {
    const links: Link[] = [{ id: 's', from: 'k', to: 'b', length: 90 }];
    const out = run([at('k', 'stiffSpring', 300, 300), at('b', 'crate', 300, 390)], links, 600);
    const stretch = gap(out.get('k')!, out.get('b')!);
    expect(stretch).toBeGreaterThan(60);
    expect(stretch).toBeLessThan(160);
  });
});
