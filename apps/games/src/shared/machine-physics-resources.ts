import type { World } from 'planck';
import type { Body } from './machine.ts';

export const PHYSICS_RESOURCE_VERSION = 1;
export type PhysicsResourceUsage = Readonly<{
  schemaVersion: typeof PHYSICS_RESOURCE_VERSION;
  parts: number;
  bodies: number;
  constraints: number;
}>;

const worlds = new WeakMap<Body[], World>();

// Record the actual prepared world, not an estimate from the catalogue.
// Dynamic clutch engagement and future compound mechanisms are included.
export function registerPhysicsResources(items: Body[], world: World) {
  if (!worlds.has(items)) worlds.set(items, world);
}

export function physicsResourceUsage(items: Body[]): PhysicsResourceUsage | undefined {
  const world = worlds.get(items);
  if (!world) return;
  return {
    schemaVersion: PHYSICS_RESOURCE_VERSION,
    parts: items.length,
    bodies: world.getBodyCount(),
    constraints: world.getJointCount(),
  };
}
