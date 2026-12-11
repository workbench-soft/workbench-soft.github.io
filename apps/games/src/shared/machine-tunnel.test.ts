import { describe, expect, it } from 'vitest';
import { compileTunnel } from './machine-tunnel.ts';
import { pointInPolygon, rectPolygon, terrainPolygons } from './machine-terrain-geometry.ts';
import type { TunnelPreset } from './machine-terrain-types.ts';

const straight: TunnelPreset = {
  id: 'tube',
  path: [
    { x: 100, y: 300 },
    { x: 500, y: 300 },
  ],
  inner: { w: 60, h: 60 },
  wall: 16,
  niches: [{ at: 200, side: 'left', depth: 40, accepts: ['bumper'] }],
};

const covered = (pieces: ReturnType<typeof compileTunnel>['terrain'], x: number, y: number) =>
  pieces.some((piece) => terrainPolygons(piece).some((poly) => pointInPolygon(poly, x, y)));

describe('W17 CH01 tunnel compiler', () => {
  it('lays two walls beside a straight path with a gap and pocket at the niche', () => {
    const { terrain, sockets, zones } = compileTunnel(straight);
    expect(covered(terrain, 150, 262)).toBe(true);
    expect(covered(terrain, 150, 338)).toBe(true);
    expect(covered(terrain, 300, 262)).toBe(false);
    expect(covered(terrain, 300, 300 - 30 - 40 - 8)).toBe(true);
    expect(covered(terrain, 300, 300)).toBe(false);
    expect(sockets).toEqual([{ id: 'tube-niche-0', x: 300, y: 250, a: 0, accepts: ['bumper'] }]);
    expect(zones).toHaveLength(1);
    expect(pointInPolygon(rectPolygon(zones[0], zones[0].size), 300, 300)).toBe(true);
    expect(pointInPolygon(rectPolygon(zones[0], zones[0].size), 300, 250)).toBe(false);
  });

  it('closes the outer corner of a bend', () => {
    const bend: TunnelPreset = {
      id: 'bend',
      path: [
        { x: 100, y: 100 },
        { x: 300, y: 100 },
        { x: 300, y: 300 },
      ],
      inner: { w: 60, h: 60 },
      wall: 16,
    };
    const { terrain, zones } = compileTunnel(bend);
    expect(covered(terrain, 300 + 38, 100 - 38)).toBe(true);
    expect(covered(terrain, 300, 100)).toBe(false);
    expect(zones).toHaveLength(2);
  });

  it('adds depth faces only in spatial levels and leaves the camera face open on request', () => {
    expect(compileTunnel(straight).terrain.some((piece) => piece.z !== undefined)).toBe(false);
    const closed = compileTunnel(straight, true).terrain.filter(
      (piece) => piece.id.includes('-top-') || piece.id.includes('-bottom-'),
    );
    const open = compileTunnel({ ...straight, open: 'top' }, true).terrain.filter((piece) =>
      piece.id.includes('-top-'),
    );
    expect(closed.map((piece) => piece.z)).toEqual([38, -38]);
    expect(open).toHaveLength(0);
  });
});
