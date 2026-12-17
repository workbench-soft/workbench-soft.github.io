import { type Body as PhysicsBody, Box, Circle, type RevoluteJoint, type World } from 'planck';
import type { Body, Link } from './machine.ts';
import { prepareMechanism } from './machine-mechanism-handlers.ts';
import { bodyType, collisionProxy, sensorFixture } from './machine-body-contract.ts';
import { beltMotorIds } from './machine-transmission-rules.ts';
import { checkedMaterial } from './machine-physical-parameters.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { PPM } from './machine-physics-scale.ts';

export { PPM };
export type Entry = { model: Body; body: PhysicsBody; axle?: RevoluteJoint };

export function createEntries(world: World, items: Body[], links: Link[] = []): Entry[] {
  const beltMotors = beltMotorIds(items, links);
  return items.map((model) => {
    const original = shapedSpec(model);
    const part = beltMotors.has(model.id)
      ? { ...original, transmission: 'belt' as const, drive: original.motor }
      : original;
    const material = checkedMaterial(model.kind, part);
    const proxy = collisionProxy(part);
    const body = world.createBody({
      type: bodyType(part),
      position: { x: model.x / PPM, y: model.y / PPM },
      angle: model.a,
      linearVelocity: { x: model.vx / PPM, y: model.vy / PPM },
      angularVelocity: part.signal === 'actuator' ? 0 : (part.motor ?? model.spin),
      bullet: !part.fixed,
      linearDamping: 0.06,
      angularDamping: 0.12,
    });
    const fixture = { isSensor: sensorFixture(part), ...material };
    if (proxy.shape === 'compound') {
      for (const { x, y, w, h, angle } of proxy.boxes)
        body.createFixture(new Box(w / (2 * PPM), h / (2 * PPM), { x: x / PPM, y: y / PPM }, angle), fixture);
    } else {
      const shape =
        proxy.shape === 'circle'
          ? new Circle(proxy.radius / PPM)
          : new Box(proxy.width / (2 * PPM), proxy.height / (2 * PPM));
      body.createFixture(shape, fixture);
    }
    if (part.massOffsetX !== undefined) {
      const x = part.massOffsetX / PPM;
      const mass = body.getMass();
      body.setMassData({ center: { x, y: 0 }, mass, I: body.getInertia() + mass * x * x });
    }
    const axle = part.releaseLatch ? undefined : prepareMechanism({ world, body, model, spec: part, ppm: PPM });
    if (part.transmission) return { model, body, axle };
    return { model, body };
  });
}
