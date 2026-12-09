import { DistanceJoint, PrismaticJoint } from 'planck';
import type { MechanismContext } from './machine-mechanism-handlers.ts';

export function attachCompliantPlate({ world, body, spec, ppm }: MechanismContext) {
  const profile = spec.compliant;
  if (!profile) return;
  const origin = body.getWorldCenter();
  const axis = body.getWorldVector({ x: 0, y: 1 });
  const length = (profile.travel + 10) / ppm;
  const mount = { x: origin.x + axis.x * length, y: origin.y + axis.y * length };
  const ground = world.createBody({ position: mount });
  world.createJoint(
    new PrismaticJoint(
      { enableLimit: true, lowerTranslation: 0, upperTranslation: profile.travel / ppm },
      ground,
      body,
      origin,
      axis,
    ),
  );
  world.createJoint(
    new DistanceJoint({ frequencyHz: profile.frequency, dampingRatio: profile.damping }, ground, body, mount, origin),
  );
}
