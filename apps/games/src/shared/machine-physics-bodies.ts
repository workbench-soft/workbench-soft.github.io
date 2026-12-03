import { type Body as PhysicsBody, Box, Circle, RevoluteJoint, type World } from 'planck';
import { PARTS, type Body } from './machine.ts';

export const PPM = 40;
export type Entry = { model: Body; body: PhysicsBody; axle?: RevoluteJoint };

export function createEntries(world: World, items: Body[]): Entry[] {
  return items.map((model) => {
    const part = PARTS[model.kind];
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
      isSensor: part.signal === 'sensor',
      density: part.density ?? 1,
      friction: part.friction ?? 0.45,
      restitution: part.restitution ?? 0.18,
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
    if (part.pivot) {
      const axle = world.createBody({ position: body.getPosition() });
      world.createJoint(
        new RevoluteJoint(
          { enableLimit: true, lowerAngle: -1.25, upperAngle: 1.25 },
          axle,
          body,
          body.getWorldCenter(),
        ),
      );
    }
    return { model, body };
  });
}
