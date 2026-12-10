import { describe, expect, it } from 'vitest';
import type { Part } from './machine.ts';
import { spatialWallHit } from './machine-terrain-spatial.ts';
import { placementIssue } from './machine-terrain-placement.ts';
import { pose, slab } from './spatial-missions/geometry.ts';
import { SPATIAL_MISSIONS } from './spatial-missions/missions.ts';

const floor = slab('floor', 480, 630, 0, 960, 20, 800);
const wall = slab('wall', 480, 500, 0, 160, 160, 22);
const ramp = (y: number, z = 0, q = pose(0, 0)): Part => ({ id: 'r', kind: 'ramp', x: 480, y, z, a: 0, q });

describe('S3D07 spatial wall check', () => {
  it('lets a ramp rest on the floor and refuses one sunk into it', () => {
    expect(spatialWallHit(floor, ramp(612))).toBe(false);
    expect(spatialWallHit(floor, ramp(616))).toBe(true);
  });

  it('lets a ramp stand in front of a wall and refuses one inside it', () => {
    expect(spatialWallHit(wall, ramp(500, 60))).toBe(false);
    expect(spatialWallHit(wall, ramp(500, 0))).toBe(true);
    // Turned a quarter, the ramp reaches 75 px in depth and meets the wall again.
    expect(spatialWallHit(wall, ramp(500, 60, pose(Math.PI / 2, 0)))).toBe(true);
  });

  it('accepts every reference ramp of chapter 12 where the planar check refused some', () => {
    for (const mission of SPATIAL_MISSIONS)
      for (const part of mission.solution)
        expect(placementIssue(mission.level, part, mission.solution)).toBeUndefined();
  });
});
