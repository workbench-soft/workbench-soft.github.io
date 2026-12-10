import type { Goal, Level } from './machine-level-types.ts';
import type { Socket, TerrainPiece, Zone } from './machine-terrain-types.ts';
import { compileTunnel } from './machine-tunnel.ts';
import { spaceOf } from './machine-space.ts';

export const HOLE_RADIUS = 30;
export const HOLE_DEPTH = 40;
export const HOLE_SETTLE_TICKS = 30;
export const HOLE_MAX_SPEED = 30;
const RIM = 8;

export type ResolvedTerrain = { terrain: TerrainPiece[]; zones: Zone[]; sockets: Socket[] };
const EMPTY: ResolvedTerrain = Object.freeze({ terrain: [], zones: [], sockets: [] }) as ResolvedTerrain;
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
// level's own floor ends at the posts.
export function holeTerrain(goal: Goal): TerrainPiece[] {
  const { radius, depth } = holeSize(goal);
  const base = { shape: 'box', material: 'metal' } as const;
  const id = `hole-${goal.id}`;
  return [
    { ...base, id: `${id}-l`, x: goal.x - radius - RIM / 2, y: goal.y + depth / 2, size: { w: RIM, h: depth } },
    { ...base, id: `${id}-r`, x: goal.x + radius + RIM / 2, y: goal.y + depth / 2, size: { w: RIM, h: depth } },
    { ...base, id: `${id}-b`, x: goal.x, y: goal.y + depth + RIM / 2, size: { w: 2 * (radius + RIM), h: RIM } },
  ];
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
