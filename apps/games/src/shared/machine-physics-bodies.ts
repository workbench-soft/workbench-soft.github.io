import { type Body as PhysicsBody, Box, Circle, RevoluteJoint, type World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { attachSlide } from './machine-linear-physics.ts';
import { checkedMaterial } from './machine-physical-parameters.ts';

export const PPM = 40;
export type Entry = { model: Body; body: PhysicsBody; axle?: RevoluteJoint };

export function createEntries(world: World, items: Body[]): Entry[] {
  return items.map((model) => {
    const part = PARTS[model.kind];
    const material = checkedMaterial(model.kind, part);
    const motor = part.motor !== undefined;
    const body = world.createBody({
      type: part.transmission ? 'dynamic' : motor ? 'kinematic' : part.fixed ? 'static' : 'dynamic',
      position: { x: model.x / PPM, y: model.y / PPM },
      angle: model.a,
      linearVelocity: { x: model.vx / PPM, y: model.vy / PPM },
      angularVelocity: part.signal === 'actuator' ? 0 : (part.motor ?? model.spin),
      bullet: !part.fixed,
      linearDamping: 0.06,
      angularDamping: 0.12,
    });
    body.createFixture(part.round ? new Circle(part.w / (2 * PPM)) : new Box(part.w / (2 * PPM), part.h / (2 * PPM)), {
      isSensor: part.signal === 'sensor' && part.sensorMode !== 'limit' && part.sensorMode !== 'pressure',
      ...material,
    });
    if (part.transmission) {
      const ground = world.createBody({ position: body.getPosition() });
      const axle = world.createJoint(
        new RevoluteJoint(
          {
            enableMotor: part.drive !== undefined && part.signal !== 'actuator',
            motorSpeed: part.drive ?? 0,
            maxMotorTorque: 120,
          },
          ground,
          body,
          body.getWorldCenter(),
        ),
      );
      return { model, body, axle: axle ?? undefined };
    }
    if (part.slide) attachSlide(world, body, model.a, part.slide, PPM);
    if (part.pivot) {
      const anchor = body.getWorldPoint({ x: (part.pivotOffset ?? 0) / PPM, y: 0 });
      const axle = world.createBody({ position: anchor });
      const limit = part.pivotLimit ?? 1.25;
      world.createJoint(
        new RevoluteJoint({ enableLimit: true, lowerAngle: -limit, upperAngle: limit }, axle, body, anchor),
      );
    }
    return { model, body };
  });
}
