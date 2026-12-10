import { Polygon, type Body as PhysicsBody, type World } from 'planck';
import type { Body } from './machine.ts';
import type { TerrainPiece } from './machine-terrain-types.ts';
import { terrainPolygons } from './machine-terrain-geometry.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { PPM } from './machine-physics-bodies.ts';

// A11: a door slides along its own -y axis by its height while its source
// part sends a signal, taking 18 ticks (300 ms) each way.
export const DOOR_TICKS = 18;
type Door = { piece: TerrainPiece; body: PhysicsBody; ticks: number };
const doors = new WeakMap<Body[], Door[]>();

export function doorOpening(items: Body[], id: string): number {
  return (doors.get(items)?.find((door) => door.piece.id === id)?.ticks ?? 0) / DOOR_TICKS;
}

// The shift of an open door in world pixels, for renderers.
export function doorShift(piece: TerrainPiece, open: number) {
  const a = piece.a ?? 0;
  const travel = piece.size.h * open;
  return { dx: Math.sin(a) * travel, dy: -Math.cos(a) * travel };
}

export function createDoors(
  world: World,
  items: Body[],
  pieces: readonly TerrainPiece[],
  material: (piece: TerrainPiece) => object,
): (() => void) | undefined {
  const list: Door[] = pieces.map((piece) => {
    const body = world.createBody({ type: 'kinematic', position: { x: piece.x / PPM, y: piece.y / PPM } });
    for (const poly of terrainPolygons(piece))
      body.createFixture(
        new Polygon(poly.map(([x, y]) => ({ x: (x - piece.x) / PPM, y: (y - piece.y) / PPM }))),
        material(piece),
      );
    return { piece, body, ticks: 0 };
  });
  if (!list.length) return undefined;
  doors.set(items, list);
  // Runs after each world step and sets the speed the next step uses.
  return () => {
    for (const door of list) {
      const target = hasSignal(items, door.piece.door!.signalFrom) ? DOOR_TICKS : 0;
      const sign = Math.sign(target - door.ticks);
      door.ticks += sign;
      const { dx, dy } = doorShift(door.piece, sign / DOOR_TICKS);
      door.body.setLinearVelocity({ x: (dx / PPM) * 60, y: (dy / PPM) * 60 });
    }
  };
}
