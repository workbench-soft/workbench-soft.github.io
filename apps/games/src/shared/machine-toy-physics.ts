import { Circle, RevoluteJoint, type Body, type World } from 'planck';
import { PARTS } from './machine-catalog.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import type { ToyProfile, WheelToy } from './machine-toy-profile.ts';

function wheels(world: World, body: Body, profile: WheelToy) {
  return [-profile.axleX, profile.axleX].map((x) => {
    const point = body.getWorldPoint({ x: x / PPM, y: profile.axleY / PPM });
    const wheel = world.createDynamicBody({ position: point, angle: body.getAngle(), angularDamping: 0.18 });
    wheel.createFixture(new Circle(profile.radius / PPM), { density: 0.8, friction: 1.35, restitution: 0.08 });
    return world.createJoint(
      new RevoluteJoint({ maxMotorTorque: profile.torque, motorSpeed: profile.speed }, body, wheel, point),
    )!;
  });
}

function touchingSupport(body: Body) {
  for (let edge = body.getContactList(); edge; edge = edge.next) {
    if (!edge.contact.isTouching() || !edge.contact.isEnabled()) continue;
    const normal = edge.contact.getWorldManifold(null)?.normal;
    const direction = edge.contact.getFixtureA().getBody() === body ? 1 : -1;
    if (normal && normal.y * direction > 0.55) return true;
  }
  return false;
}

function jumper(body: Body, profile: Extract<ToyProfile, { mode: 'jump' }>) {
  let remaining = 0;
  return () => {
    if (remaining > 0) remaining--;
    if (remaining || !touchingSupport(body) || body.getLinearVelocity().y < -0.2) return;
    body.applyLinearImpulse({ x: 0, y: -body.getMass() * profile.jumpSpeed }, body.getWorldCenter(), true);
    remaining = profile.cooldown;
  };
}

function drive(world: World, body: Body, profile: WheelToy, bait: readonly Entry[]) {
  const axles = wheels(world, body, profile);
  let tick = 0;
  function baitAhead() {
    return bait.some(({ body: target }) => {
      const { x, y } = body.getLocalPoint(target.getWorldCenter());
      return x > 0 && Math.hypot(x, y) * PPM <= profile.reach!;
    });
  }
  return () => {
    const on = profile.mode === 'cart' || (profile.mode === 'windup' ? tick < profile.charge! : baitAhead());
    for (const axle of axles) {
      if (axle.isMotorEnabled() !== on) {
        axle.enableMotor(on);
        body.setAwake(true);
      }
    }
    tick++;
  };
}

export function toyUpdater(world: World, entries: readonly Entry[]) {
  const bait = entries.filter(({ model }) => model.kind === 'toyCheese');
  const updates = entries.flatMap(({ model, body }) => {
    const spec = PARTS[model.kind].toy;
    if (!spec) return [];
    return [spec.mode === 'jump' ? jumper(body, spec) : drive(world, body, spec, bait)];
  });
  return () => {
    for (const update of updates) update();
  };
}
