import { Polygon, type World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import type { TerrainMaterial, Zone } from './machine-terrain-types.ts';
import { resolveTerrain, type ResolvedTerrain } from './machine-terrain-resolve.ts';
import {
  partPolygons,
  pointInPolygon,
  polygonsOverlap,
  rectPolygon,
  terrainPolygons,
} from './machine-terrain-geometry.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';

export const TERRAIN_MATERIALS: Record<TerrainMaterial, { friction: number; restitution: number }> = {
  stone: { friction: 0.6, restitution: 0.1 },
  wood: { friction: 0.5, restitution: 0.2 },
  metal: { friction: 0.25, restitution: 0.15 },
  rubber: { friction: 0.9, restitution: 0.65 },
};

const bound = new WeakMap<Body[], ResolvedTerrain>();

// Runs bind their level before the first tick; the world reads it on creation.
export function bindLevelTerrain(items: Body[], level: Level | undefined): void {
  if (level && !bound.has(items)) bound.set(items, resolveTerrain(level));
}

export function boundTerrain(items: Body[]): ResolvedTerrain | undefined {
  return bound.get(items);
}

function zoneShapes(zones: readonly Zone[], kind: Zone['kind']) {
  return zones.filter((zone) => zone.kind === kind).map((zone) => ({ zone, poly: rectPolygon(zone, zone.size) }));
}

// Walls become static bodies. The returned observer records gate passes and
// hazard touches by loose round parts after each world step.
export function createTerrain(world: World, items: Body[], entries: Entry[]): (() => void) | undefined {
  const terrain = bound.get(items);
  if (!terrain || (!terrain.terrain.length && !terrain.zones.length)) return undefined;
  for (const piece of terrain.terrain) {
    const body = world.createBody({ type: 'static' });
    const material = TERRAIN_MATERIALS[piece.material];
    for (const poly of terrainPolygons(piece))
      body.createFixture(new Polygon(poly.map(([x, y]) => ({ x: x / PPM, y: y / PPM }))), { density: 0, ...material });
  }
  const gates = zoneShapes(terrain.zones, 'gate');
  const hazards = zoneShapes(terrain.zones, 'hazard');
  if (!gates.length && !hazards.length) return undefined;
  const movers = entries.filter(({ model }) => PARTS[model.kind].round && !PARTS[model.kind].fixed);
  return () => {
    for (const { model, body } of movers) {
      const p = body.getPosition();
      const pose = { kind: model.kind, x: p.x * PPM, y: p.y * PPM, a: body.getAngle() };
      for (const { zone, poly } of gates)
        if (pointInPolygon(poly, pose.x, pose.y)) recordPhysicsEvent(items, 'gate', model.id, zone.id);
      if (!hazards.length) continue;
      const shape = partPolygons(pose);
      for (const { zone, poly } of hazards)
        if (shape.some((part) => polygonsOverlap(part, poly))) recordPhysicsEvent(items, 'hazard', model.id, zone.id);
    }
  };
}
