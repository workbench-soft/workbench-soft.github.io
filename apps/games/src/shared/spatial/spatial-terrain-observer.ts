import type { World } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-bodies.ts';
import { recordPhysicsEvent } from '../machine-physics-events.ts';
import { hasSignal } from '../machine-signal-graph.ts';
import { DOOR_TICKS } from '../machine-terrain-doors.ts';
import { boundTerrain } from '../machine-terrain-physics.ts';
import { pointInZone, sphereTouchesZone } from '../machine-terrain-spatial-zones.ts';
import { doorPosition } from '../machine-terrain-door-pose.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import { PARTS, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialSensors } from './spatial-sensors.ts';
import type { SpatialDoor } from './spatial-terrain.ts';

// Doors keep their opening in the body pose, so a restored snapshot resumes where the run was.
function doorMover(world: World, items: Body[], doors: readonly SpatialDoor[]) {
  const state = doors.map((door) => {
    const t = world.getRigidBody(door.handle).translation();
    const shift = Math.hypot(t.x * PPM - door.piece.x, t.y * PPM - door.piece.y, t.z * PPM - (door.piece.z ?? 0));
    return { door, ticks: Math.round((shift / door.piece.size.h) * DOOR_TICKS) };
  });
  return () => {
    for (const item of state) {
      const target = hasSignal(items, item.door.piece.door!.signalFrom) ? DOOR_TICKS : 0;
      item.ticks += Math.sign(target - item.ticks);
      const [x, y, z] = doorPosition(item.door.piece, item.ticks / DOOR_TICKS);
      world.getRigidBody(item.door.handle).setNextKinematicTranslation({ x: x / PPM, y: y / PPM, z: z / PPM });
    }
  };
}

// A ball whose centre is in a gate box passes it; a ball that touches a hazard box fails the run.
function zoneWatcher(items: Body[], entries: SpatialEntry[]) {
  const zones = boundTerrain(items)?.zones ?? [];
  const gates = zones.filter((zone) => zone.kind === 'gate');
  const hazards = zones.filter((zone) => zone.kind === 'hazard');
  if (!gates.length && !hazards.length) return () => {};
  const movers = entries.filter(({ model }) => PARTS[model.kind].round && !PARTS[model.kind].fixed);
  return () => {
    for (const { model } of movers) {
      const at: V3 = [model.x, model.y, model.z ?? 0];
      const radius = PARTS[model.kind].w / 2;
      for (const zone of gates) if (pointInZone(zone, at)) recordPhysicsEvent(items, 'gate', model.id, zone.id);
      for (const zone of hazards)
        if (sphereTouchesZone(zone, at, radius)) recordPhysicsEvent(items, 'hazard', model.id, zone.id);
    }
  };
}

/** Work after each solver step: sensor signals from contacts, door targets for the next step, gate and hazard events. */
export function spatialTerrainObserver(
  world: World,
  entries: SpatialEntry[],
  items: Body[],
  doors: readonly SpatialDoor[],
  colliders: Map<number, Body>,
): () => void {
  const sensors = spatialSensors(world, entries, items, colliders);
  const move = doors.length ? doorMover(world, items, doors) : () => {};
  const zones = zoneWatcher(items, entries);
  return () => {
    sensors();
    move();
    zones();
  };
}
