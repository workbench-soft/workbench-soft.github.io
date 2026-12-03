import { type Body as PhysicsBody, Box, Circle, type RevoluteJoint, type World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { prepareMechanism } from './machine-mechanism-handlers.ts';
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
    const axle = prepareMechanism({ world, body, model, spec: part, ppm: PPM });
    if (part.transmission) return { model, body, axle };
    return { model, body };
  });
}
