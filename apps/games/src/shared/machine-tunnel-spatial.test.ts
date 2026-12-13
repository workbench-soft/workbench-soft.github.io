import { describe, expect, it } from 'vitest';
import { compileTunnel } from './machine-tunnel.ts';
import { pointInZone } from './machine-terrain-spatial-zones.ts';
import type { TerrainPiece, TunnelPreset, Zone } from './machine-terrain-types.ts';
import type { V3 } from './machine-tunnel-frame.ts';

const covered = (pieces: readonly TerrainPiece[], p: V3) =>
  pieces.some((piece) => pointInZone(piece as unknown as Zone, p));
/** A tunnel through the points given as x, y, z triples. */
const tube = (flat: number[], extra: Partial<TunnelPreset> = {}): TunnelPreset => ({
  id: 't',
  path: Array.from({ length: flat.length / 3 }, (_, i) => ({ x: flat[3 * i], y: flat[3 * i + 1], z: flat[3 * i + 2] })),
  inner: { w: 60, h: 60 },
  wall: 12,
  ...extra,
});
const all = (pieces: readonly TerrainPiece[], points: V3[]) => points.map((p) => covered(pieces, p));

describe('W17 CH05 spatial tunnel compiler', () => {
  it('walls a run into depth on four sides and keeps its middle clear', () => {
    const { terrain, zones } = compileTunnel(tube([400, 300, 200, 400, 300, -200]), true);
    expect(terrain).toHaveLength(4);
    expect(covered(terrain, [400, 300, 0])).toBe(false);
    const sides: V3[] = [
      [400, 260, 0],
      [400, 340, 0],
      [360, 300, 0],
      [440, 300, 0],
    ];
    expect(all(terrain, sides)).toEqual([true, true, true, true]);
    expect(pointInZone(zones[0], [400, 300, 0])).toBe(true);
    expect(pointInZone(zones[0], [400, 300, 260])).toBe(false);
  });

  it('leaves the camera face off an open tunnel', () => {
    const open = compileTunnel(tube([100, 300, 0, 500, 300, 0], { open: 'top' }), true).terrain;
    expect(open.map((piece) => piece.id.split('-')[1])).toEqual(['left', 'right', 'bottom']);
  });

  it('turns from the drawing plane into depth with the corner closed and the passage open', () => {
    const { terrain } = compileTunnel(tube([100, 300, 0, 400, 300, 0, 400, 300, -300]), true);
    const passage: V3[] = [
      [400, 300, 0],
      [370, 300, -10],
      [400, 300, -60],
    ];
    expect(all(terrain, passage)).toEqual([false, false, false]);
    const corner: V3[] = [
      [440, 300, 0],
      [400, 300, 40],
      [430, 300, 30],
    ];
    expect(all(terrain, corner)).toEqual([true, true, true]);
  });

  it('opens a ceiling niche above a run and seats its socket there', () => {
    const niches = [{ at: 200, side: 'left' as const, depth: 40, accepts: ['fan' as const] }];
    const { terrain, sockets } = compileTunnel(tube([100, 300, 0, 500, 300, 0], { niches }), true);
    const [socket] = sockets;
    expect([socket.x, socket.y, socket.z]).toEqual([300, 250, 0]);
    expect(socket.q).toEqual([0, 0, 0, 1]);
    expect(covered(terrain, [300, 262, 0])).toBe(false);
    const pocket: V3[] = [
      [300, 224, 0],
      [300, 250, 40],
      [220, 262, 0],
    ];
    expect(all(terrain, pocket)).toEqual([true, true, true]);
  });

  it('puts a far niche behind a run and turns its socket with the run', () => {
    const niches = [{ at: 150, side: 'bottom' as const, depth: 30, accepts: ['ramp' as const] }];
    const [socket] = compileTunnel(tube([100, 300, 0, 100, 600, 0], { niches }), true).sockets;
    expect([socket.x, socket.y, socket.z]).toEqual([100, 450, -45]);
    const [, , qz, qw] = socket.q!;
    expect(2 * Math.atan2(qz, qw)).toBeCloseTo(Math.PI / 2);
  });
});
