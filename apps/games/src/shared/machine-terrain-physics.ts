import { Polygon, type Body as PhysicsBody, type World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import type { TerrainMaterial, TerrainPiece, Zone } from './machine-terrain-types.ts';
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
import { createDoors } from './machine-terrain-doors.ts';
import { watchWalls } from './machine-wall-breaks.ts';
import { DIRT, dirtDrag, joinObservers } from './machine-terrain-dirt.ts';

export const TERRAIN_MATERIALS: Record<TerrainMaterial, { friction: number; restitution: number }> = {
  stone: { friction: 0.6, restitution: 0.1 },
  brick: { friction: 0.65, restitution: 0.08 },
  wood: { friction: 0.5, restitution: 0.2 },
  dirt: { friction: 1, restitution: 0 },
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

const fixture = (piece: { material: TerrainMaterial }) => ({ density: 0, ...TERRAIN_MATERIALS[piece.material] });

function wallBody(world: World, piece: TerrainPiece): PhysicsBody {
  const body = world.createBody({ type: 'static' });
  if (piece.material === 'dirt') body.setUserData(DIRT);
  for (const poly of terrainPolygons(piece))
    body.createFixture(new Polygon(poly.map(([x, y]) => ({ x: x / PPM, y: y / PPM }))), fixture(piece));
  return body;
}

// Walls become static bodies and doors kinematic ones. The returned observer
// moves the doors and records gate passes and hazard touches after each step.
export function createTerrain(world: World, items: Body[], entries: Entry[]): (() => void) | undefined {
  const terrain = bound.get(items);
  if (!terrain || (!terrain.terrain.length && !terrain.zones.length)) return undefined;
  const still = terrain.terrain.filter((item) => !item.door);
  const built = new Map<TerrainPiece, PhysicsBody | PhysicsBody[]>(
    still.map((piece) => [piece, wallBody(world, piece)]),
  );
  watchWalls(items, terrain.breakable, (piece, left) => {
    for (const body of [built.get(piece) ?? []].flat()) world.destroyBody(body);
    built.set(
      piece,
      left.map((run) => wallBody(world, run)),
    );
  });
  const doors = createDoors(
    world,
    items,
    terrain.terrain.filter((item) => item.door),
    fixture,
  );
  const zones = observeZones(items, terrain.zones, entries);
  const dirt = terrain.terrain.some((piece) => piece.material === 'dirt') ? dirtDrag(entries) : undefined;
  return joinObservers([zones, doors, dirt]);
}

function observeZones(items: Body[], zones: readonly Zone[], entries: Entry[]): (() => void) | undefined {
  const gates = zoneShapes(zones, 'gate');
  const hazards = zoneShapes(zones, 'hazard');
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
