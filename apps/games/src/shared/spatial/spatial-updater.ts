import type { World } from '@dimforge/rapier3d-deterministic-compat';
import { PARTS, type Body, type Link } from '../machine.ts';
import { spatialSensorState } from './spatial-sensor-state.ts';
import { rapier } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialFieldUpdater } from './spatial-fields.ts';
import { spatialPoweredMotorUpdater } from './spatial-powered-motors.ts';
import { spatialLightUpdater } from './spatial-light.ts';
import { spatialRockers } from './spatial-rockers.ts';
import { spatialGenerators } from './spatial-generators.ts';
import { spatialMechanisms } from './spatial-mechanisms.ts';
import { spatialSignalUpdater } from './spatial-signals.ts';

/** Update signals before forces, matching the planar tick order. */
export function spatialUpdater(
  world: World,
  entries: SpatialEntry[],
  items: Body[],
  colliders: Map<number, Body>,
  links: Link[],
) {
  // Remote sensors, such as a whistling kettle, write their signal straight into this state.
  if (items.some(({ kind }) => PARTS[kind].remoteSensor)) spatialSensorState(items);
  const rockers = spatialRockers(entries, items);
  const generators = spatialGenerators(entries, items);
  const signals = spatialSignalUpdater(entries, items, links);
  const motors = spatialPoweredMotorUpdater(entries, items);
  const fields = spatialFieldUpdater(entries, items);
  const mechanisms = spatialMechanisms(world, entries, items, colliders, links);
  const light = spatialLightUpdater(rapier(), world, entries, items, colliders);
  return () => {
    rockers();
    signals();
    generators();
    motors();
    fields();
    mechanisms();
    light();
  };
}
