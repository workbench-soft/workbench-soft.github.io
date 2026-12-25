import type { Goal, Level } from './machine-level-types.ts';
import type { Socket, TerrainPiece, Zone } from './machine-terrain-types.ts';
import { compileTunnel } from './machine-tunnel.ts';
import { breakableWall } from './machine-terrain-blocks.ts';
import { spaceOf } from './machine-space.ts';

export const HOLE_RADIUS = 30;
export const HOLE_DEPTH = 40;
export const HOLE_SETTLE_TICKS = 30;
export const HOLE_MAX_SPEED = 30;
const RIM = 8;

/** `breakable` holds the authored walls a blast can break; tunnels and cups never do. */
export type ResolvedTerrain = { terrain: TerrainPiece[]; breakable: TerrainPiece[]; zones: Zone[]; sockets: Socket[] };
const EMPTY: ResolvedTerrain = Object.freeze({ terrain: [], breakable: [], zones: [], sockets: [] }) as ResolvedTerrain;
const cache = new WeakMap<Level, ResolvedTerrain>();

export function isSpatialLevel(level: Level): boolean {
  return spaceOf(level) === 'spatial';
}

export function holeSize(goal: Goal) {
  return {
    radius: goal.radius ?? HOLE_RADIUS,
    depth: goal.depth ?? HOLE_DEPTH,
    settleTicks: goal.settleTicks ?? HOLE_SETTLE_TICKS,
    maxSpeed: goal.maxSpeed ?? HOLE_MAX_SPEED,
  };
}

// A hole is a cup below its mouth at (x, y): two rim posts and a floor. The
// level's own floor ends at the posts. A cup with z sits at that depth, with a
// front and a back wall; without z it runs through the whole world.
export function holeTerrain(goal: Goal): TerrainPiece[] {
  const { radius, depth } = holeSize(goal);
  const span = 2 * (radius + RIM);
  const deep = goal.z === undefined ? undefined : span;
  const box = (key: string, x: number, y: number, w: number, h: number, z = goal.z, d = deep): TerrainPiece => ({
    shape: 'box',
    material: 'metal',
    id: `hole-${goal.id}-${key}`,
    x,
    y,
    ...(z === undefined ? {} : { z }),
    size: d === undefined ? { w, h } : { w, h, d },
  });
  const cup = [
    box('l', goal.x - radius - RIM / 2, goal.y + depth / 2, RIM, depth),
    box('r', goal.x + radius + RIM / 2, goal.y + depth / 2, RIM, depth),
    box('b', goal.x, goal.y + depth + RIM / 2, span, RIM),
  ];
  if (goal.z === undefined) return cup;
  const wall = (key: string, dz: number) => box(key, goal.x, goal.y + depth / 2, span, depth, goal.z! + dz, RIM);
  return [...cup, wall('f', radius + RIM / 2), wall('k', -radius - RIM / 2)];
}

export function hasTerrain(level: Level): boolean {
  return !!(
    level.terrain?.length ||
    level.tunnels?.length ||
    level.zones?.length ||
    level.sockets?.length ||
    level.goals.some((goal) => goal.kind === 'hole')
  );
}

// Everything the physics, placement checks and renderers use: authored walls,
// compiled tunnels and the cups of hole goals.
export function resolveTerrain(level: Level): ResolvedTerrain {
  if (!hasTerrain(level)) return EMPTY;
  const hit = cache.get(level);
  if (hit) return hit;
  const spatial = isSpatialLevel(level);
  const out: ResolvedTerrain = {
    terrain: [...(level.terrain ?? [])],
    breakable: (level.terrain ?? []).filter(breakableWall),
    zones: [...(level.zones ?? [])],
    sockets: [...(level.sockets ?? [])],
  };
  for (const tunnel of level.tunnels ?? []) {
    const compiled = compileTunnel(tunnel, spatial);
    out.terrain.push(...compiled.terrain);
    out.zones.push(...compiled.zones);
    out.sockets.push(...compiled.sockets);
  }
  for (const goal of level.goals) if (goal.kind === 'hole') out.terrain.push(...holeTerrain(goal));
  cache.set(level, out);
  return out;
}
