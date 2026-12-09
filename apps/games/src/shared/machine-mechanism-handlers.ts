import { RevoluteJoint, type Body as PhysicsBody, type World } from 'planck';
import type { Body } from './machine.ts';
import type { PartSpec } from './machine-materials.ts';
import { effectiveSlide } from './machine-linear-settings.ts';
import { attachCompliantPlate } from './machine-compliant-physics.ts';
import { attachSlide } from './machine-linear-physics.ts';

export const MECHANISM_HANDLER_VERSION = 1;
export type MechanismContext = {
  world: World;
  body: PhysicsBody;
  model: Body;
  spec: PartSpec;
  ppm: number;
};

type MechanismHandler = {
  supports: (spec: PartSpec) => boolean;
  prepare: (context: MechanismContext) => RevoluteJoint | undefined;
};

const rotor: MechanismHandler = {
  supports: (spec) => !!spec.transmission,
  prepare: ({ world, body, spec, model }) => {
    const ground = world.createBody({ position: body.getPosition() });
    return (
      world.createJoint(
        new RevoluteJoint(
          {
            enableMotor: spec.drive !== undefined && spec.signal !== 'actuator',
            motorSpeed: model.driveSpeed ?? spec.drive ?? 0,
            maxMotorTorque: model.driveTorque ?? spec.driveTorque ?? 120,
          },
          ground,
          body,
          body.getWorldCenter(),
        ),
      ) ?? undefined
    );
  },
};

const slide: MechanismHandler = {
  supports: (spec) => !!spec.slide,
  prepare: ({ world, body, model, spec, ppm }) => {
    if (spec.slide) attachSlide(world, body, model.a, effectiveSlide(model, spec.slide), ppm);
    return undefined;
  },
};

const pivot: MechanismHandler = {
  supports: (spec) => !!spec.pivot,
  prepare: ({ world, body, spec, ppm }) => {
    const anchor = body.getWorldPoint({ x: (spec.pivotOffset ?? 0) / ppm, y: 0 });
    const axle = world.createBody({ position: anchor });
    const limit = spec.pivotLimit ?? 1.25;
    const { min, max } = spec.pivotTravel ?? { min: -limit, max: limit };
    const joint = world.createJoint(
      new RevoluteJoint(
        { enableLimit: true, lowerAngle: min, upperAngle: max, ...catapultMotor(spec) },
        axle,
        body,
        anchor,
      ),
    );
    return spec.releaseLatch ? (joint ?? undefined) : undefined;
  },
};

// A released catapult spring drives the arm toward its lower stop.
const catapultMotor = ({ catapult }: PartSpec) =>
  catapult ? { enableMotor: true, motorSpeed: -catapult.speed, maxMotorTorque: catapult.torque } : {};

const secondaryHandlers = [slide, pivot] as const;

// Keep the original solver ordering: rotors own their axle; other
// bodies may compose a slide and a pivot. The returned axle is used by
// signal-controlled drives. Reset rebuilds all joints in a fresh world.
export function prepareMechanism(context: MechanismContext): RevoluteJoint | undefined {
  if (rotor.supports(context.spec)) return rotor.prepare(context);
  if (context.spec.compliant) attachCompliantPlate(context);
  for (const handler of secondaryHandlers) {
    if (handler.supports(context.spec)) {
      const joint = handler.prepare(context);
      if (joint) return joint;
    }
  }
  return undefined;
}
