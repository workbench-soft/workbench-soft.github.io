import { describe, expect, it } from 'vitest';
import type { Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import { placementIssue, seatedSocket, snapToSocket } from './machine-terrain-placement.ts';
import type { Zone } from './machine-terrain-types.ts';

const base = { title: 'Zones', description: '', budget: 3, parts: [], goals: [], space: 'spatial' as const };
const box = (id: string, kind: Zone['kind'], z: number): Zone =>
  ({ id, kind, x: 400, y: 400, z, size: { w: 200, h: 100, d: 100 } }) as Zone;
const ramp = (z: number, x = 400): Part => ({ id: 'r', kind: 'ramp', x, y: 400, z, a: 0 });

describe('W17 CH05 placement rules in depth', () => {
  it('refuses a part in a no-build box but not one in front of it', () => {
    const level = { ...base, zones: [box('n', 'noBuild', 0)] } as Level;
    expect(placementIssue(level, ramp(0), [])).toBe('terrain-no-build');
    expect(placementIssue(level, ramp(120), [])).toBeUndefined();
  });

  it('keeps a part inside a build-only box in depth', () => {
    const level = { ...base, zones: [box('b', 'buildOnly', -100)], buildOnlyInZones: true } as Level;
    expect(placementIssue(level, ramp(-100), [])).toBeUndefined();
    expect(placementIssue(level, ramp(0), [])).toBe('terrain-build-only');
  });

  it('seats a fan in a ceiling niche by depth and turn, and refuses a ramp there', () => {
    const level = {
      ...base,
      tunnels: [
        {
          id: 't',
          path: [
            { x: 100, y: 300, z: -200 },
            { x: 500, y: 300, z: -200 },
          ],
          inner: { w: 60, h: 60 },
          wall: 12,
          niches: [{ at: 200, side: 'left', depth: 40, accepts: ['fan'] }],
        },
      ],
    } as Level;
    const fan: Part = { id: 'f', kind: 'fan', x: 310, y: 255, z: -190, a: 0 };
    const seated = snapToSocket(level, fan, []);
    expect([seated.x, seated.y, seated.z]).toEqual([300, 250, -200]);
    expect(seatedSocket(level, seated)?.id).toBe('t-niche-0');
    expect(seatedSocket(level, { ...seated, z: -150 })).toBeUndefined();
    expect(placementIssue(level, seated, [])).toBeUndefined();
    expect(placementIssue(level, { ...fan, kind: 'ramp' }, [])).toBe('terrain-socket-kind');
  });
});
