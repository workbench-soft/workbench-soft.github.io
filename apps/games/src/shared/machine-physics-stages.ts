import type { World } from 'planck';
import { STEP, WORLD, type Body } from './machine.ts';
import { registerPhysicsResources } from './machine-physics-resources.ts';
import { beginEventTick } from './machine-physics-events.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';

export const PHYSICS_STAGE_VERSION = 1;
export type PhysicsTickContext = {
  world: World;
  entries: Entry[];
  updateFields: () => void;
  observeStep?: () => void;
};

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

function syncBodies(entries: Entry[]) {
  for (const { model, body } of entries) {
    if (body.isStatic()) continue;
    let p = body.getPosition();
    let v = body.getLinearVelocity();
    if (Math.abs(p.x) > WORLD / PPM || Math.abs(p.y) > WORLD / PPM) {
      body.setTransform({ x: clamp(p.x, WORLD / PPM), y: clamp(p.y, WORLD / PPM) }, body.getAngle());
      body.setLinearVelocity({ x: 0, y: 0 });
      p = body.getPosition();
      v = body.getLinearVelocity();
    }
    model.x = p.x * PPM;
    model.y = p.y * PPM;
    model.a = body.getAngle();
    model.vx = v.x * PPM;
    model.vy = v.y * PPM;
    model.spin = body.getAngularVelocity();
  }
}

// Fixed phase order is part of deterministic replay: open evidence tick,
// update prepared capabilities, integrate the world, publish physical poses.
export function tickPhysics(items: Body[], context: PhysicsTickContext) {
  registerPhysicsResources(items, context.world);
  beginEventTick(items);
  context.updateFields();
  context.world.step(STEP);
  context.observeStep?.();
  syncBodies(context.entries);
}
