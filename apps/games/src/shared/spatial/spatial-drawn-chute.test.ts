import { beforeAll, describe, expect, it } from 'vitest';
import { partsOverlap, spatialWallHit } from '../machine-terrain-spatial.ts';
import { bodies, type Part } from '../machine.ts';
import { slab } from '../spatial-missions/geometry.ts';
import { chuteThrough } from '../walled3d/missions-c.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { drawnChuteFixture } from './spatial-drawn-fixture.ts';
import { stepSpatial } from './spatial-world.ts';
import { triangleDistance } from './triangle-distance.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const [chute] = drawnChuteFixture.parts;
const part = (kind: Part['kind'], x: number, y: number, z: number): Part => ({ id: 'other', kind, x, y, z, a: 0 });

describe('drawn chute in the spatial world', () => {
  it('carries a ball round a bend into the depth and off its far end', () => {
    const live = bodies(drawnChuteFixture);
    const ball = live.find(({ id }) => id === 'ball')!;
    let farthestRight = 0;
    for (let tick = 0; tick < 300 && ball.y < 420; tick++) {
      stepSpatial(live);
      farthestRight = Math.max(farthestRight, ball.x);
    }
    expect(farthestRight).toBeGreaterThan(460);
    expect(farthestRight).toBeLessThan(520);
    expect(ball.z).toBeLessThan(-260);
    expect(live.find(({ id }) => id === 'chute')!.x).toBeCloseTo(chute.x, 3);
  });

  it('keeps its channel free, but not its floor or rims', () => {
    // The floor of the track is at y 218 under x 200.
    expect(partsOverlap(chute, part('ball', 200, 193, 0))).toBe(false);
    expect(partsOverlap(chute, part('ball', 200, 205, 0))).toBe(true);
    expect(partsOverlap(part('ball', 200, 193, 14), chute)).toBe(true);
    expect(partsOverlap(chute, part('ball', 200, 330, -200))).toBe(false);
    expect(partsOverlap(chute, part('beam', 300, 235, 0))).toBe(true);
  });

  it('may cross another chute, so two of them join', () => {
    const next = chuteThrough('next', [[480, 350, -260], [480, 420, -500]]); // prettier-ignore
    expect(partsOverlap(chute, next)).toBe(false);
  });

  it('hits a wall that the track runs through, not one inside the bend', () => {
    expect(spatialWallHit(slab('wall', 300, 240, 0, 20, 200, 200), chute)).toBe(true);
    expect(spatialWallHit(slab('block', 280, 300, -200, 200, 300, 200), chute)).toBe(false);
  });
});

describe('distance from a point to a triangle', () => {
  it('measures to the face, an edge or a corner, whichever is nearest', () => {
    expect(triangleDistance([-1, -1, 2], [1, -1, 2], [0, 1, 2])).toBeCloseTo(2);
    expect(triangleDistance([-1, 3, 0], [1, 3, 0], [0, 5, 0])).toBeCloseTo(3);
    expect(triangleDistance([3, 4, 0], [9, 4, 0], [3, 9, 0])).toBeCloseTo(5);
  });
});
